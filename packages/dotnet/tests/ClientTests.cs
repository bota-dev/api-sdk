using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Text.Json.Nodes;
using System.Threading;
using System.Threading.Tasks;
using Bota.Api.Models;
using static Bota.Api.Tests.Support;

namespace Bota.Api.Tests;

/// <summary>What the shared cases cannot say: settings, time limits, retries, cancelling, keys and connections.</summary>
public static class ClientTests
{
    private static readonly Answer Failed = new(503, """{"error":{"code":"x"}}""");
    private static readonly Answer Silent = new(200, "") { Silent = true };
    private static readonly RequestOptions Once = new() { MaxRetries = 0 };

    private static async Task Between(int least, int most, string name, Func<Task> call)
    {
        long start = Stopwatch.GetTimestamp();
        await call();
        double time = Stopwatch.GetElapsedTime(start).TotalMilliseconds;
        Check(time >= least - 20 && time < most, $"{name} took {time} ms");
    }

    public static async Task TestSettings()
    {
        BotaApiClientOptions[] refused =
        [
            new() { ApiKey = Key, Timeout = TimeSpan.Zero }, new() { ApiKey = Key, Timeout = TimeSpan.FromSeconds(121) }, new() { ApiKey = Key, Timeout = Timeout.InfiniteTimeSpan },
            new() { ApiKey = Key, MaxRetries = 3 }, new() { ApiKey = Key, MaxRetries = -1 }, new() { ApiKey = Key, MaxResponseBytes = 0 }, new() { ApiKey = Key, MaxResponseBytes = (64 << 20) + 1 },
            new() { ApiKey = Key, CredentialProvider = _ => ValueTask.FromResult(Key) }, new(), new() { ApiKey = "" }, new() { ApiKey = Key, BaseUrl = "http://api.bota.dev/v1" },
        ];
        foreach (BotaApiClientOptions options in refused) await Fails(ErrorKind.InvalidInput, () => Made(options));
        using HttpClientHandler following = new();
        using SocketsHttpHandler sockets = new();
        using Outer outer = new() { InnerHandler = sockets };
        foreach (HttpMessageHandler handler in (HttpMessageHandler[])[following, sockets, outer]) await Fails(ErrorKind.InvalidInput, () => Made(new() { ApiKey = Key, HttpHandler = handler }));
        foreach (string key in (string[])["with space", "with\nline", "line\n", "é", new string('k', 8193)]) await Fails(ErrorKind.Credentials, () => Made(new() { ApiKey = key }));
        await Made(new() { ApiKey = Key, Timeout = TimeSpan.FromSeconds(120), MaxRetries = 0, MaxResponseBytes = 64 << 20 });
    }

    private sealed class Outer : DelegatingHandler;

    private static Task Made(BotaApiClientOptions options)
    {
        using BotaApiClient client = new(options);
        return Task.CompletedTask;
    }

    public static void TestTheKeyGoesOnlyToACheckedAddress()
    {
        foreach ((string address, string want) in ((string, string)[])[("https://api.bota.dev/v1", "https://api.bota.dev/v1"), ("https://api.bota.dev/v1/", "https://api.bota.dev/v1"),
            ("https://proxy.example:8443/a/v1/", "https://proxy.example:8443/a/v1"), ("http://localhost:3000/v1", "http://localhost:3000/v1"),
            ("http://127.0.0.1:3000/v1", "http://127.0.0.1:3000/v1"), ("http://[::1]:3000/v1", "http://[::1]:3000/v1")])
        {
            Same(Core.CheckedRoot(address, true), want, address);
            Same(Core.CheckedRoot(address, false), address.StartsWith("https:", StringComparison.Ordinal) ? want : null, address);
        }
        foreach (string? address in (string?[])[null, "", "api.bota.dev/v1", "/v1", "https://api.bota.dev", "https://api.bota.dev/v2", "https:///v1", "https://:443/v1",
            "https://user:pass@api.bota.dev/v1", "https://api.bota.dev/v1?x=1", "https://api.bota.dev/v1#x", "https://api.bota.dev/v1?", "https://api.bota.dev:99999/v1",
            "https://api.bota.dev/../v1", "https://api.bota.dev/%2e%2E/v1", "https://api.bota.dev/a%2Fb/v1", "https://api.bota.dev/a%5cb/v1",
            "https://api.bota.dev\\@other.example/v1", "https://api.bota.dev/é/v1", "https://api.bota.dev/a b/v1", "http://api.bota.dev/v1",
            "http://localhost.example/v1", "http://127.0.0.1.example/v1", "http://10.0.0.1/v1", "ftp://localhost/v1", "https://api.bota.dev/v1\n"])
        {
            Same(Core.CheckedRoot(address, true), null, address);
        }
    }

    public static async Task TestRetries()
    {
        (string Name, Answer Reply, int Sends, int Least)[] cases =
        [
            ("502", new(502, "{}"), 3, 300),
            ("503 with a time", Failed.With("Retry-After", "1"), 3, 2000),
            ("503 with a long time", Failed.With("Retry-After", "11"), 1, 0),
            ("503 with a very long time", Failed.With("Retry-After", "99999999999999999999"), 1, 0),
            ("503 with an unreadable time", Failed.With("Retry-After", "soon"), 3, 300),
            ("504", new(504, "{}"), 3, 300),
            ("500", new(500, "{}"), 1, 0),
            ("429 without a time", new(429, "{}"), 1, 0),
            ("429 with a time", new Answer(429, "{}").With("Retry-After", "1"), 3, 2000),
            ("429 for the quota", new Answer(429, """{"error":{"code":"RATE_LIMIT_EXCEEDED"}}""").With("Retry-After", "1"), 1, 0),
            ("a lost connection", new(0, "") { Lost = new HttpRequestException("synthetic") }, 3, 300),
            ("an answer that is cut off", new(200, "{\"id\":") { Cut = new IOException("synthetic") }, 3, 300),
            ("an answer that is not JSON", new(200, "{"), 1, 0),
            ("a 503 page that is not JSON", new Answer(503, "<html>").With("Content-Type", "text/html"), 3, 300),
            ("a 503 that is compressed", Failed.With("Content-Encoding", "gzip"), 1, 0),
            ("a redirect", new(307, "{}"), 1, 0),
        ];
        // Every case waits for real, so they run at the same time.
        await Task.WhenAll(cases.Select(async item =>
        {
            int sends = 0;
            using BotaApiClient client = Client(_ =>
            {
                sends++;
                return item.Reply;
            });
            await Between(item.Least, item.Least * 2 + 900, item.Name, async () =>
            {
                try
                {
                    await client.Recordings.GetAsync("rec_1");
                    Check(false, item.Name + " gave an answer");
                }
                catch (BotaApiException e)
                {
                    Same(e.Outcome, null, item.Name);
                }
            });
            Same(sends, item.Sends, item.Name);
        }));
    }

    public static async Task TestARetryCanSucceedWithAnotherKey()
    {
        int keys = 0;
        int sends = 0;
        using BotaApiClient client = Client(request =>
        {
            Same(request.Headers.NonValidated["Authorization"].ToString(), $"Bearer key_{++sends}", "the key");
            return sends == 1 ? Failed : new Answer(200, """{"id":"rec_1"}""");
        }, new() { CredentialProvider = _ => ValueTask.FromResult($"key_{++keys}") });
        Same((await client.Recordings.GetAsync("rec_1")).Data.Id, "rec_1", "the answer");
        Same(sends, 2, "attempts");
    }

    public static void TestRetryAfter()
    {
        DateTimeOffset now = new(2027, 1, 2, 3, 4, 5, TimeSpan.Zero);
        Same(Core.RetryAfter("Sat, 02 Jan 2027 03:04:09 GMT", now), TimeSpan.FromSeconds(4), "a date");
        Same(Core.RetryAfter("Thu, 01 Jan 1970 00:00:00 GMT", now), TimeSpan.Zero, "a date in the past");
        Same(Core.RetryAfter("0", now), TimeSpan.Zero, "no time");
        foreach (string text in (string[])["", "-1", "1.5", "+1", "Thu, 1 Jan 1970 00:00:00 GMT", "Fri, 01 Jan 1970 00:00:00 GMT"]) Same(Core.RetryAfter(text, now), null, text);
    }

    public static async Task TestTimeLimits()
    {
        RequestOptions brief = new() { Timeout = TimeSpan.FromMilliseconds(300) };
        using BotaApiClient silent = Client(_ => Silent);
        await Between(300, 1200, "a read", async () => Same((await Fails(ErrorKind.Deadline, () => silent.Recordings.GetAsync("rec_1", brief))).Outcome, null, "a read"));
        await Between(300, 1200, "a write", async () => Same((await Fails(ErrorKind.Deadline, () => silent.EndUsers.CreateAsync(new(), brief))).Outcome, Outcome.Unknown, "a write"));
        using BotaApiClient own = Client(_ => Silent, new() { ApiKey = Key, Timeout = TimeSpan.FromMilliseconds(300) });
        await Between(300, 1200, "the limit of the client", () => Fails(ErrorKind.Deadline, () => own.Recordings.GetAsync("rec_1")));
        using BotaApiClient keyless = Client(Unused, new() { CredentialProvider = async _ => await new TaskCompletionSource<string>().Task });
        await Between(300, 1200, "a provider that never answers", async () => Same((await Fails(ErrorKind.Deadline, () => keyless.EndUsers.CreateAsync(new(), brief))).Outcome, Outcome.NotSubmitted, "a provider"));

        // The time limit covers the waits too, so an attempt that cannot fit is not made.
        int sends = 0;
        using BotaApiClient busy = Client(_ =>
        {
            sends++;
            return Failed.With("Retry-After", "5");
        });
        await Between(0, 900, "a wait that does not fit", async () => Same((await Fails(ErrorKind.Http, () => busy.Recordings.GetAsync("rec_1", new() { Timeout = TimeSpan.FromSeconds(4) }))).Status, 503, "status"));
        Same(sends, 1, "attempts");

        // One limit covers every page and the work between them.
        int pages = 0;
        using BotaApiClient endless = Client(_ => new Answer(200, $$"""{"data":[],"has_more":true,"next_cursor":"{{++pages}}"}"""));
        await Fails(ErrorKind.Deadline, async () =>
        {
            await foreach (Result page in endless.EndUsers.ListPagesAsync(null, new() { Timeout = TimeSpan.FromMilliseconds(500) })) await Task.Delay(200);
        });
        Check(pages is 2 or 3, $"{pages} pages");
    }

    public static async Task TestCancelling()
    {
        using CancellationTokenSource source = new();
        using BotaApiClient client = Client(_ =>
        {
            source.Cancel();
            return Silent;
        });
        BotaApiException stopped = await Fails(ErrorKind.Aborted, () => client.EndUsers.CreateAsync(new(), null, source.Token));
        Check(stopped.Outcome == Outcome.Unknown && stopped.InnerException is OperationCanceledException, stopped);
        using BotaApiClient unused = Client(Unused);
        Same((await Fails(ErrorKind.Aborted, () => unused.EndUsers.CreateAsync(new(), null, source.Token))).Outcome, Outcome.NotSubmitted, "outcome");

        // A wait before the next attempt ends at once, and a cancelled enumeration too.
        using CancellationTokenSource later = new();
        using BotaApiClient busy = Client(_ =>
        {
            later.CancelAfter(300);
            return Failed.With("Retry-After", "9");
        });
        await Between(280, 1500, "a stopped wait", () => Fails(ErrorKind.Aborted, () => busy.Recordings.GetAsync("rec_1", null, later.Token)));
        await Fails(ErrorKind.Aborted, async () =>
        {
            await foreach (Result page in unused.EndUsers.ListPagesAsync().WithCancellation(source.Token)) Check(false, "a page");
        });
    }

    public static async Task TestExceptionsDoNotShowTheKey()
    {
        const string Special = "sk_\"<&/+=";
        Answer echo = new Answer(400, """{"error":{"code":"bad","param":"p","message":"got sk_\"\u003c&\/+= and sk\u005f\"<&/+=","request_id":"req_1","list":[{"sk_\"<&/+=":1.50}]}}""").With("X-Echo", "Bearer " + Special);
        using BotaApiClient client = Client(_ => echo, new() { ApiKey = Special });
        BotaApiException e = await Fails(ErrorKind.Http, () => client.EndUsers.CreateAsync(new()));
        string shown = $"{e} {e.Body!.ToJsonString()} {string.Join(", ", e.Headers!.SelectMany(entry => entry.Value))} {e.ApiMessage}";
        Check(!shown.Contains("sk_", StringComparison.Ordinal) && shown.Contains("1.50", StringComparison.Ordinal) && shown.Contains("Bearer [REDACTED]", StringComparison.Ordinal), shown);
        Same(e.ApiMessage, "got [REDACTED] and [REDACTED]", "message");
        Same($"{e.Code} {e.Param} {e.RequestId} {e.Status}", "bad p req_1 400", "details");
        Same(e.Message, "bota: the API answered with an error (status 400, code bad)", "text");
        using BotaApiClient other = Client(_ => new Answer(400, "{}").With("x-request-id", "req_2"));
        Same((await Fails(ErrorKind.Http, () => other.EndUsers.CreateAsync(new()))).RequestId, "req_2", "request id");

        using BotaApiClient broken = Client(_ => new Answer(400, """{"error":{"code":"bad","message":"\ud800"}}"""));
        Same((await Fails(ErrorKind.Http, () => broken.EndUsers.CreateAsync(new()))).Code, "bad", "a message with half a character");

        using BotaApiClient lost = Client(_ => new Answer(0, "") { Lost = new HttpRequestException("refused") });
        BotaApiException failure = await Fails(ErrorKind.Transport, () => lost.Recordings.GetAsync("rec_private", Once));
        Check(failure.InnerException is HttpRequestException && !failure.ToString().Contains("rec_private", StringComparison.Ordinal) && failure.Headers is null && failure.Body is null, failure);
    }

    public static async Task TestCredentialProviderFailure()
    {
        InvalidOperationException own = new("no key today");
        foreach (Func<CancellationToken, ValueTask<string>> provider in (Func<CancellationToken, ValueTask<string>>[])[_ => throw own, _ => ValueTask.FromException<string>(own), _ => new("two\nlines"), _ => new(""), _ => new((string)null!)])
        {
            using BotaApiClient client = Client(Unused, new() { CredentialProvider = provider });
            BotaApiException e = await Fails(ErrorKind.Credentials, () => client.EndUsers.CreateAsync(new()));
            Same(e.Outcome, Outcome.NotSubmitted, "outcome");
            Check(e.InnerException is null || e.InnerException == own, e);
        }
    }

    public static async Task TestUnusableAnswers()
    {
        Answer good = new(200, "{}");
        (Answer Reply, ErrorKind Kind)[] answers =
        [
            (good.With("Content-Type", "text/html"), ErrorKind.InvalidResponse), (good.With("Content-Type", null), ErrorKind.InvalidResponse), (good.With("Content-Encoding", "gzip"), ErrorKind.InvalidResponse),
            (new(200, Encoding.Latin1.GetBytes("{\"id\":\"ÿ\"}")), ErrorKind.InvalidResponse), (new(200, Encoding.Unicode.GetBytes("{}")), ErrorKind.InvalidResponse),
            (new(200, $"{{\"id\":\"{new string('x', 100)}\"}}"), ErrorKind.ResponseTooLarge), (good with { Cut = new IOException("synthetic") }, ErrorKind.Transport),
            .. ((string[])["", "{}{}", "[]", "null", new string('[', 50), "{\"id\":NaN}"]).Select(body => (new Answer(200, body), ErrorKind.InvalidResponse)),
        ];
        foreach ((Answer reply, ErrorKind kind) in answers)
        {
            using BotaApiClient client = Client(_ => reply, new() { ApiKey = Key, MaxResponseBytes = 100 });
            Same((await Fails(kind, () => client.Recordings.GetAsync("rec_1", Once))).Status, 200, kind);
        }
        foreach (string type in (string[])["application/json", "Application/JSON ; charset=utf-8", "application/problem+json"])
        {
            using BotaApiClient client = Client(_ => new Answer(200, "\ufeff{\"id\":\"rec_1\"}").With("Content-Type", type));
            Same((await client.Recordings.GetAsync("rec_1")).Data.Id, "rec_1", type);
        }
        // One field of another type does not make the rest of the answer useless.
        using BotaApiClient odd = Client(_ => new Answer(200, """{"id":7,"status":"new","title":"\ud800","later":1}"""));
        var recording = (await odd.Recordings.GetAsync("rec_1")).Data;
        Same(recording.Status, "new", "status");
        Same((int)recording.Json["later"]!, 1, "a field of a later version");
        try
        {
            Check(false, $"a number was read as text: {recording.Id}");
        }
        catch (InvalidOperationException e)
        {
            Check(e.Message.Contains("id has another type", StringComparison.Ordinal), e);
        }
    }

    public static async Task TestRealConnections()
    {
        bool followed = false;
        using Server other = new((_, _) =>
        {
            followed = true;
            return Task.CompletedTask;
        });
        using Server server = new(async (request, stream) =>
        {
            string id = request.Target.Split('/')[^1];
            string body = $"{{\"id\":\"{new string('x', id == "large" ? 2000 : 3)}\"}}";
            if (id == "lost") return;
            if (id == "slow")
            {
                await stream.WriteAsync(Encoding.ASCII.GetBytes("HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: 12\r\n\r\n{\""));
                await Task.Delay(1500);
                return;
            }
            await Server.Reply(stream, id switch { "moved" => 307, "unknown" => 401, _ => 200 }, body, id == "page" ? "text/html" : "application/json", id == "moved" ? $"Location: {other.Address}/v1/recordings/rec_1\r\n" : "");
        });
        using SocketsHttpHandler own = new() { AllowAutoRedirect = false };
        foreach (HttpMessageHandler? handler in (HttpMessageHandler?[])[null, own])
        {
            using BotaApiClient client = new(new BotaApiClientOptions { ApiKey = Key, BaseUrl = server.Address + "/v1", AllowLoopbackHttp = true, MaxResponseBytes = 1000, HttpHandler = handler });
            Same((await client.Recordings.GetAsync("rec_1")).Data.Id, "xxx", "a usual answer");
            Same((await Fails(ErrorKind.Redirect, () => client.Recordings.GetAsync("moved"))).Status, 307, "a redirect");
            Check(!followed, "the redirect was followed");
            Same((await Fails(ErrorKind.Http, () => client.Recordings.GetAsync("unknown"))).Status, 401, "a refused key");
            await Fails(ErrorKind.InvalidResponse, () => client.Recordings.GetAsync("page"));
            await Fails(ErrorKind.ResponseTooLarge, () => client.Recordings.GetAsync("large"));
            await Fails(ErrorKind.Transport, () => client.Recordings.GetAsync("lost", Once));
            // The time limit also covers a body that stops halfway.
            Same((await Fails(ErrorKind.Deadline, () => client.Recordings.GetAsync("slow", new() { MaxRetries = 0, Timeout = TimeSpan.FromMilliseconds(400) }))).Status, 200, "the status of a slow answer");
            Same((await client.Recordings.GetAsync("rec_1")).Data.Id, "xxx", "a usual answer after the failures");
        }
        // The client did not dispose the handler of the caller.
        using HttpClient http = new(own, false);
        Same((await http.GetAsync(new Uri(server.Address + "/rec_1"))).StatusCode, HttpStatusCode.OK, "the handler of the caller");
    }

    public static void TestTheSystemProxyIsNotUsed()
    {
        using BotaApiClient client = new(Key);
        SocketsHttpHandler handler = (SocketsHttpHandler)client.Shared.Handler;
        Check(!handler.UseProxy && !handler.UseCookies && !handler.AllowAutoRedirect && handler.AutomaticDecompression == DecompressionMethods.None, "the handler");
    }

    public static async Task TestBodies()
    {
        using BotaApiClient unused = Client(Unused);
        JsonObject deep = [];
        for (int level = 0; level < 2000; level++) deep = new() { ["x"] = deep };
        foreach (JsonObject metadata in (JsonObject[])[new() { ["x"] = new string('x', 1 << 20) }, new() { ["x"] = "\ud800" }, new() { ["\udc00"] = 1 }, new() { ["x"] = double.NaN }, deep])
        {
            Same((await Fails(ErrorKind.InvalidInput, () => unused.EndUsers.CreateAsync(new() { Metadata = metadata }))).Outcome, Outcome.NotSubmitted, "outcome");
        }
        await Fails(ErrorKind.InvalidInput, () => unused.EndUsers.CreateAsync(null!));
        await Fails(ErrorKind.InvalidInput, () => unused.Recordings.GetAsync(null!));
        // Null, empty and missing are three different things.
        foreach ((string want, EndUserUpdateRequest body) in ((string, EndUserUpdateRequest)[])[("{}", new()), ("""{"name":null}""", new() { Name = null }), ("""{"name":""}""", new() { Name = "" }), ("""{"metadata":{}}""", new() { Metadata = [] })])
        {
            using BotaApiClient client = Client(request =>
            {
                Same(Encoding.UTF8.GetString(Sent(request)!), want, "body");
                return new Answer(200, "{}");
            });
            await client.EndUsers.UpdateAsync("eu_1", body);
        }
        // One object can be used in two bodies.
        JsonObject shared = new() { ["a"] = 1 };
        EndUserCreateRequest one = new() { Metadata = shared };
        EndUserCreateRequest two = new() { Metadata = shared };
        SameJson(one.Json, two.Json, "a shared object");
    }

    public static void TestModels()
    {
        EndUser user = new(new JsonObject { ["id"] = "eu_1", ["name"] = "Private Name" });
        Same(user.ToString(), "EndUser { id, name }", "text");
        Result<EndUser> result = new(new Result(200, new Dictionary<string, IReadOnlyList<string>>(), user.Json), user);
        Check(!$"{result}".Contains("Private", StringComparison.Ordinal), "the text of a result shows values");
        Same(new RecordingsListQuery { Limit = 5, Cursor = null }.Json.ToJsonString(), """{"limit":5}""", "query");
    }

    public static async Task TestTheYearOfADate()
    {
        using BotaApiClient client = Client(_ => new Answer(200, """{"data":[],"has_more":false}"""));
        foreach ((string date, bool accepted) in ((string, bool)[])[("0000-01-01T00:00:00Z", false), ("0001-01-01T00:00:00Z", true), ("0010-01-01T00:00:00Z", true), ("1000-01-01T00:00:00Z", true),
            ("2027-01-02T03:04:05.123456+05:30", true), ("2027-13-01T00:00:00Z", false), ("2027-01-01T00:00:00Z\n", false), ("٢٠٢٧-01-01T00:00:00Z", false)])
        {
            RecordingsListQuery query = new() { StartDate = date };
            if (accepted) Same((await client.Recordings.ListAsync(query)).Status, 200, date);
            else await Fails(ErrorKind.InvalidInput, () => client.Recordings.ListAsync(query));
        }
    }

    public static void TestNumbers()
    {
        foreach ((double value, string want) in ((double, string)[])[(0, "0"), (-0.0, "0"), (1, "1"), (-15, "-15"), (100, "100"), (0.5, "0.5"), (-0.001, "-0.001"), (1e-6, "0.000001"), (1.5e-7, "1.5e-7"),
            (123456789.125, "123456789.125"), (9007199254740991, "9007199254740991"), (1e20, "100000000000000000000"), (1e21, "1e+21"), (0.1 + 0.2, "0.30000000000000004")])
        {
            Same(Operation.NumberText(value), want, want);
        }
    }

    public static async Task TestConcurrentCalls()
    {
        using BotaApiClient client = Client(request => new Answer(200, $"{{\"id\":\"{request.RequestUri!.Segments[^1]}\"}}"));
        string?[] ids = await Task.WhenAll(Enumerable.Range(0, 200).Select(number => Task.Run(async () => (await client.Recordings.GetAsync($"rec_{number}")).Data.Id)));
        for (int number = 0; number < ids.Length; number++) Same(ids[number], $"rec_{number}", "answer");
    }
}

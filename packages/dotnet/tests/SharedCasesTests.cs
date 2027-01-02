using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json.Nodes;
using System.Threading;
using System.Threading.Tasks;
using Bota.Api.Models;
using static Bota.Api.Tests.Support;

namespace Bota.Api.Tests;

/// <summary>Runs every shared case of contract/ that C# can write.</summary>
public static class SharedCasesTests
{
    private sealed record Given(string Id, JsonObject Path, Model Query, JsonObject? Body, RequestOptions? Options);

    /// <summary>The input and options of a case, or null when C# has no way to write them.</summary>
    private static Given? Read(JsonObject item)
    {
        JsonObject input = item["input"] as JsonObject ?? [];
        JsonObject options = item["options"] as JsonObject ?? [];
        if (input.ContainsKey("header") || input.ContainsKey("body") && input["body"] is not JsonObject || options.Any(entry => entry.Key is not ("max_retries" or "max_pages" or "max_items"))) return null;
        EndUsersListQuery query = new();
        foreach ((string name, JsonNode? value) in input["query"] as JsonObject ?? []) query.Json[name] = value?.DeepClone();
        return new Given(item["operationId"].Text(), input["path"] as JsonObject ?? [], query, input["body"] as JsonObject, item["options"] is null ? null
            : new RequestOptions { MaxRetries = (int?)options["max_retries"], MaxPages = (int?)options["max_pages"], MaxItems = (int?)options["max_items"] });
    }

    private static Task<Result> Call(Core core, Given given) => core.Call(given.Id, given.Path, given.Query, given.Body, given.Options, CancellationToken.None);

    private static Answer Reply(int status, JsonNode? body) => body is null ? new Answer(status, "").With("Content-Type", null) : new Answer(status, body.ToJsonString());

    private static JsonNode? Body(JsonObject all, JsonObject item) => item["reply"]?["body"] is { } name ? all["bodies"]![name.Text()] : null;

    public static async Task TestCalls()
    {
        JsonObject all = Contract("cases.json");
        int ran = 0;
        int impossible = 0;
        List<Task> running = [];
        foreach (JsonObject item in all["calls"]!.AsArray().Cast<JsonObject>())
        {
            if (Read(item) is { } given)
            {
                ran++;
                string? body = Body(all, item)?.ToJsonString();
                running.Add(TestCall(item, given, body, $"{ran + impossible - 1} {item.ToJsonString()}"));
            }
            else
            {
                impossible++;
            }
        }
        await Task.WhenAll(running);
        Check(ran >= 1500 && impossible > 0, $"ran {ran} cases and left out {impossible}");
        Console.WriteLine($"{ran} shared calls ran; C# cannot write the other {impossible}");
    }

    private static async Task TestCall(JsonObject item, Given given, string? body, string name)
    {
        JsonNode? answer = body is null ? null : JsonNode.Parse(body);
        int status = (int?)item["reply"]?["status"] ?? 0;
        int sends = 0;
        string? sent = null;
        JsonNode? sentBody = null;
        using BotaApiClient client = Client(request =>
        {
            sends++;
            sent = $"{request.Method} {request.RequestUri!.AbsoluteUri}";
            sentBody = SentJson(request);
            return Reply(status, answer);
        });
        try
        {
            Result result = await Call(client.Shared, given);
            Check(item["error"] is null, name + " was accepted");
            Same(result.Status, (int)item["result"]!["status"]!, name);
            SameJson(result.Json, answer, name);
            Same(sent, $"{item["sent"]!["method"]} {item["sent"]!["url"]}", name);
            SameJson(sentBody, item["sent"]!["body"], name);
        }
        catch (BotaApiException e)
        {
            JsonNode? want = item["error"];
            Same(Snake(e.Kind), (string?)want?["kind"], name + e);
            Same(e.Status, (int?)want?["status"] ?? 0, name);
            Same(e.Outcome is null ? null : Snake(e.Outcome), (string?)want?["outcome"], name);
            if (e.Kind == ErrorKind.Http) Same($"{e.Code} {e.ApiMessage}", "synthetic_failure synthetic", name);
        }
        Same(sends, (int)item["sends"]!, name);
    }

    public static async Task TestPages()
    {
        int ran = 0;
        foreach (JsonObject item in Contract("cases.json")["pages"]!.AsArray().Cast<JsonObject>())
        {
            Given given = Read(item)!;
            string name = $"{ran++} {item.ToJsonString()}";
            JsonArray replies = item["replies"]!.AsArray();
            List<string> urls = [];
            using BotaApiClient client = Client(request =>
            {
                urls.Add(request.RequestUri!.AbsoluteUri);
                return Reply(200, replies[urls.Count - 1]);
            });
            int yielded = 0;
            string? kind = null;
            try
            {
                await foreach (Result<JsonObject> page in client.Shared.Pages(given.Id, given.Path, given.Query, json => json, given.Options, CancellationToken.None)) SameJson(page.Json, replies[yielded++], name);
            }
            catch (BotaApiException e)
            {
                kind = Snake(e.Kind);
            }
            Same(yielded, (int)item["yielded"]!, name);
            Same(urls.Count, (int)item["sends"]!, name);
            Same(kind, (string?)item["error"], name);
            if (item["urls"] is JsonArray want) Same(string.Join("\n", urls), string.Join("\n", want.Select(url => url.Text())), name);
        }
        Check(ran >= 80, $"only {ran} cases");
    }

    /// <summary>Only a real connection shows which addresses and headers .NET changes.</summary>
    public static async Task TestAcceptedCallsOverARealConnection()
    {
        JsonObject all = Contract("cases.json");
        JsonObject current = [];
        string? problem = null;
        using Server server = new(async (request, stream) =>
        {
            JsonNode want = current["sent"]!;
            string got = $"{request.Method} https://api.bota.dev{request.Target}";
            if (got != $"{want["method"]} {want["url"]}") problem = got;
            else if (request.Headers["Authorization"] != "Bearer " + Key || request.Headers["Accept"] != "application/json" || request.Headers["Accept-Encoding"] != "identity") problem = "headers";
            else if (!JsonNode.DeepEquals(request.Body.Length == 0 ? null : JsonNode.Parse(request.Body), want["body"]) || request.Body.Length > 0 && request.Headers["Content-Type"] != "application/json") problem = "body";
            await Server.Reply(stream, (int)current["reply"]!["status"]!, Body(all, current)?.ToJsonString(), "application/json; charset=utf-8");
        });
        using BotaApiClient client = new(new BotaApiClientOptions { ApiKey = Key, BaseUrl = server.Address + "/v1", AllowLoopbackHttp = true });
        int ran = 0;
        foreach (JsonObject item in all["calls"]!.AsArray().Cast<JsonObject>())
        {
            if (item["result"] is null || Read(item) is not { } given) continue;
            ran++;
            current = item;
            Result result = await Call(client.Shared, given);
            Same(problem, null, item.ToJsonString());
            Same(result.Status, (int)item["result"]!["status"]!, item.ToJsonString());
            SameJson(result.Json, Body(all, item), item.ToJsonString());
        }
        Check(ran >= 250, $"only {ran} cases");
    }

    public static void TestWebhookCases()
    {
        JsonObject all = Contract("webhook-cases.json");
        int ran = 0;
        long now = (long)all["now"]!;
        foreach (JsonObject item in all["cases"]!.AsArray().Cast<JsonObject>())
        {
            ran++;
            string name = item["name"].Text();
            byte[] body = Encoding.UTF8.GetBytes(item["body"].Text());
            string secret = item["secret"].Text();
            ILookup<string, string> headers = item["headers"]!.AsObject().ToLookup(entry => entry.Key, entry => entry.Value.Text(), StringComparer.OrdinalIgnoreCase);
            IEnumerable<string?> once(string header) => headers[header];
            Same(WebhookSignature.Verify(body, once, secret, now), (bool)item["valid"]!, name);
            Check(!WebhookSignature.Verify(body, once, secret), name + ": an old request is accepted now");
            Check(!WebhookSignature.Verify(body, once, "", now) && !WebhookSignature.Verify(body, once, null, now), "an empty secret is accepted");
            Check(!WebhookSignature.Verify(body, _ => null, secret, now) && !WebhookSignature.Verify(body, _ => [], secret, now), "missing headers are accepted");
            Check(!WebhookSignature.Verify(body, header => once(header).Concat(once(header)), secret, now), name + ": two equal headers are accepted");
        }
        Check(ran >= 10, $"only {ran} cases");
    }
}

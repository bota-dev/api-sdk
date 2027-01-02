using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Runtime.CompilerServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using Bota.Api.Models;
using Headers = System.Collections.Generic.IReadOnlyDictionary<string, System.Collections.Generic.IReadOnlyList<string>>;

namespace Bota.Api;

/// <summary>What every group of methods shares: checking, sending, retrying and reading.</summary>
internal sealed partial class Core : IDisposable
{
    internal const int MaximumRetries = 2;
    private const int MaximumResponse = 64 << 20;
    private const int MaximumBody = 1 << 20;
    private const string Redacted = "[REDACTED]";
    private static readonly TimeSpan MaximumTimeout = TimeSpan.FromSeconds(120);

    private sealed record Settings(TimeSpan Timeout, int Retries, int MaxPages, int MaxItems)
    {
        internal bool Valid => Timeout > TimeSpan.Zero && Timeout <= MaximumTimeout && Retries is >= 0 and <= MaximumRetries && MaxPages is >= 1 and <= 10_000 && MaxItems is >= 1 and <= 1_000_000;
    }

    private readonly string root;
    private readonly Func<CancellationToken, ValueTask<string>> credentials;
    private readonly int maxResponse;
    private readonly Settings settings;
    private readonly HttpClient http;

    internal HttpMessageHandler Handler { get; }

    internal Core(BotaApiClientOptions options)
    {
        ArgumentNullException.ThrowIfNull(options);
        settings = new Settings(options.Timeout, options.MaxRetries, 100, 10_000);
        root = CheckedRoot(options.BaseUrl, options.AllowLoopbackHttp) ?? "";
        maxResponse = options.MaxResponseBytes;
        if (root.Length == 0 || !settings.Valid || maxResponse is < 1 or > MaximumResponse || options.CredentialProvider is null == string.IsNullOrEmpty(options.ApiKey) || FollowsRedirects(options.HttpHandler))
        {
            throw new BotaApiException(ErrorKind.InvalidInput);
        }
        string key = options.ApiKey ?? "";
        if (options.CredentialProvider is null && !ValidKey(key)) throw new BotaApiException(ErrorKind.Credentials);
        credentials = options.CredentialProvider ?? (_ => ValueTask.FromResult(key));
        Handler = options.HttpHandler ?? new SocketsHttpHandler
        {
            AllowAutoRedirect = false,
            UseProxy = false,
            UseCookies = false,
            AutomaticDecompression = DecompressionMethods.None,
            // A long-lived client must notice when the address of the API changes.
            PooledConnectionLifetime = TimeSpan.FromMinutes(5),
        };
        http = new HttpClient(Handler, options.HttpHandler is null) { Timeout = Timeout.InfiniteTimeSpan };
    }

    public void Dispose() => http.Dispose();

    private static bool FollowsRedirects(HttpMessageHandler? handler) => handler switch
    {
        SocketsHttpHandler sockets => sockets.AllowAutoRedirect,
        HttpClientHandler client => client.AllowAutoRedirect,
        DelegatingHandler outer => FollowsRedirects(outer.InnerHandler),
        _ => false,
    };

    private static bool ValidKey(string? key) => key is not null && Key().IsMatch(key);

    /// <summary>Gives only an address that a key may be sent to: https, or http on this computer when allowed. Otherwise null.</summary>
    internal static string? CheckedRoot(string? address, bool loopback)
    {
        if (address is null || Address().Match(address) is not { Success: true } match || RefusedInAddress().IsMatch(address)) return null;
        string scheme = match.Groups["scheme"].Value.ToLowerInvariant();
        string host = match.Groups["host"].Value;
        if (scheme == "http" && !(loopback && Loopback().IsMatch(host)) || !Uri.TryCreate(address, UriKind.Absolute, out Uri? parsed) || parsed.HostNameType == UriHostNameType.Unknown) return null;
        string path = match.Groups["path"].Value;
        if (path.EndsWith('/')) path = path[..^1];
        return path.EndsWith("/v1", StringComparison.Ordinal) && !path.Split('/').Any(part => part is "." or "..") ? scheme + "://" + match.Groups["authority"].Value + path : null;
    }

    /// <summary>One checked call.</summary>
    private sealed class Request
    {
        internal required Operation Operation { get; init; }

        /// <summary>It asks for one page of a list.</summary>
        internal required bool Paging { get; init; }

        internal string Target { get; set; } = "";

        internal byte[]? Body { get; set; }

        internal int Retries { get; set; }

        internal bool Sent { get; set; }

        /// <summary>Adds to the exception of a write whether the write may have taken effect.</summary>
        internal BotaApiException Failed(BotaApiException failure)
        {
            if (Operation.Method != "GET") failure.Outcome = Sent ? Outcome.Unknown : Outcome.NotSubmitted;
            return failure;
        }

        internal bool IsEmpty(int status) => Operation.Success.TryGetValue(status, out string? kind) && kind == "empty";
    }

    private Settings Changed(RequestOptions? options) => options is null ? settings
        : new Settings(options.Timeout ?? settings.Timeout, options.MaxRetries ?? settings.Retries, options.MaxPages ?? settings.MaxPages, options.MaxItems ?? settings.MaxItems);

    /// <summary>Checks everything about a call that can be checked before anything is sent.</summary>
    private static Request Prepare(string id, JsonObject path, JsonObject query, JsonObject? body, RequestOptions? options, Settings settings, bool paging)
    {
        Request request = new() { Operation = Operation.Table[id], Paging = paging };
        string? target = null;
        if (settings.Valid && (options?.MaxRetries is null or 0 || request.Operation.Retry) && (paging || options is not { MaxPages: not null } and not { MaxItems: not null }))
        {
            try
            {
                if (body is null || WellFormed(body))
                {
                    request.Body = body is null ? null : Encoding.UTF8.GetBytes(body.ToJsonString());
                    if (request.Body is null || request.Body.Length <= MaximumBody) target = request.Operation.Target(path, query, body is not null);
                }
            }
            catch (Exception e) when (e is ArgumentException or InvalidOperationException or NotSupportedException or JsonException)
            {
                // A value that is not JSON, such as NaN or an object of another library.
            }
        }
        if (target is null) throw request.Failed(new BotaApiException(ErrorKind.InvalidInput));
        request.Target = target;
        request.Retries = request.Operation.Retry ? settings.Retries : 0;
        return request;
    }

    private static bool WellFormed(JsonNode? node) => node switch
    {
        JsonObject values => values.All(entry => Operation.WellFormed(entry.Key) && WellFormed(entry.Value)),
        JsonArray list => list.All(WellFormed),
        JsonValue value when value.TryGetValue(out string? text) => Operation.WellFormed(text),
        _ => true,
    };

    internal async Task<Result> Call(string id, JsonObject path, Model? query, JsonObject? body, RequestOptions? options, CancellationToken cancellation)
    {
        Settings changed = Changed(options);
        Request request = Prepare(id, path, query?.Json ?? [], body, options, changed, false);
        using CancellationTokenSource limit = CancellationTokenSource.CreateLinkedTokenSource(cancellation);
        limit.CancelAfter(changed.Timeout);
        return await Send(request, Stopwatch.GetTimestamp(), changed.Timeout, limit.Token, cancellation).ConfigureAwait(false);
    }

    internal async Task<Result<T>> Call<T>(string id, JsonObject path, Model? query, JsonObject? body, Func<JsonObject, T> read, RequestOptions? options, CancellationToken cancellation)
    {
        Result result = await Call(id, path, query, body, options, cancellation).ConfigureAwait(false);
        return new Result<T>(result, read(result.Json!));
    }

    /// <summary>Follows the cursor of a list. One time limit covers all pages of one enumeration.</summary>
    internal async IAsyncEnumerable<Result<T>> Pages<T>(string id, JsonObject path, Model? query, Func<JsonObject, T> read, RequestOptions? options, [EnumeratorCancellation] CancellationToken cancellation)
    {
        long start = Stopwatch.GetTimestamp();
        Settings changed = Changed(options);
        Operation.Cursor cursor = Operation.Table[id].Page!;
        JsonObject values = query is null ? [] : (JsonObject)query.Json.DeepClone();
        HashSet<string> seen = [];
        if (Text(values[cursor.Parameter]) is { } first) seen.Add(first);
        using CancellationTokenSource limit = CancellationTokenSource.CreateLinkedTokenSource(cancellation);
        int items = 0;
        for (int pages = 1; ; pages++)
        {
            Request request = Prepare(id, path, values, null, options, changed, true);
            if (pages == 1) limit.CancelAfter(changed.Timeout);
            Result result = await Send(request, start, changed.Timeout, limit.Token, cancellation).ConfigureAwait(false);
            bool more = result.Json![cursor.More]?.GetValueKind() == JsonValueKind.True;
            if (result.Json[cursor.Items] is not JsonArray list || !more && result.Json[cursor.More]?.GetValueKind() != JsonValueKind.False || (items += list.Count) > changed.MaxItems)
            {
                throw new BotaApiException(ErrorKind.Pagination);
            }
            string next = Text(result.Json[cursor.Next]) ?? "";
            if (more && (next.Length == 0 || !seen.Add(next))) throw new BotaApiException(ErrorKind.Pagination);
            yield return new Result<T>(result, read(result.Json));
            if (!more) yield break;
            if (pages >= changed.MaxPages || items >= changed.MaxItems) throw new BotaApiException(ErrorKind.Pagination);
            values[cursor.Parameter] = next;
        }
    }

    private static string? Text(JsonNode? node)
    {
        try
        {
            return node?.GetValueKind() == JsonValueKind.String ? node.GetValue<string>() : null;
        }
        catch (InvalidOperationException)
        {
            // JSON can hold half of a surrogate pair, which .NET does not read.
            return null;
        }
    }

    /// <summary>Makes the attempts of one call. The first token also has the time limit, the second is only the caller's.</summary>
    private async Task<Result> Send(Request request, long start, TimeSpan timeout, CancellationToken limit, CancellationToken cancellation)
    {
        for (int attempt = 0; ; attempt++)
        {
            Attempt tried = new();
            try
            {
                return await Try(request, tried, limit).ConfigureAwait(false);
            }
            catch (Exception e) when (limit.IsCancellationRequested && e is OperationCanceledException or BotaApiException { Kind: ErrorKind.Transport or ErrorKind.Credentials } && limit.IsCancellationRequested)
            {
                throw request.Failed(Ended(tried, e as OperationCanceledException ?? e.InnerException, cancellation));
            }
            catch (BotaApiException failure)
            {
                request.Failed(failure);
                TimeSpan? wait = RetryDelay(failure, tried, attempt);
                if (attempt >= request.Retries || wait is null || wait >= timeout - Stopwatch.GetElapsedTime(start)) throw;
                try
                {
                    await Task.Delay(wait.Value, limit).ConfigureAwait(false);
                }
                catch (OperationCanceledException e)
                {
                    throw request.Failed(Ended(tried, e, cancellation));
                }
            }
        }
    }

    private static BotaApiException Ended(Attempt tried, Exception? cause, CancellationToken cancellation) =>
        new(cancellation.IsCancellationRequested ? ErrorKind.Aborted : ErrorKind.Deadline, tried.Status, tried.Headers, null, cause);

    /// <summary>What is known about the answer of one sending.</summary>
    private sealed class Attempt
    {
        internal int Status { get; set; }

        internal Headers? Headers { get; set; }

        internal string After { get; set; } = "";

        /// <summary>The answer rules out another attempt.</summary>
        internal bool Blocked { get; set; }
    }

    private async Task<Result> Try(Request request, Attempt tried, CancellationToken limit)
    {
        limit.ThrowIfCancellationRequested();
        string key;
        try
        {
            key = await credentials(limit).AsTask().WaitAsync(limit).ConfigureAwait(false);
        }
        catch (Exception e)
        {
            throw new BotaApiException(ErrorKind.Credentials, cause: e);
        }
        if (!ValidKey(key)) throw new BotaApiException(ErrorKind.Credentials);
        limit.ThrowIfCancellationRequested();

        // .NET would otherwise rewrite some escaped characters.
        using HttpRequestMessage outgoing = new(new HttpMethod(request.Operation.Method), new Uri(root + request.Target, new UriCreationOptions { DangerousDisablePathAndQueryCanonicalization = true }));
        outgoing.Headers.TryAddWithoutValidation("Authorization", "Bearer " + key);
        outgoing.Headers.TryAddWithoutValidation("Accept", "application/json");
        outgoing.Headers.TryAddWithoutValidation("Accept-Encoding", "identity");
        if (request.Body is not null)
        {
            outgoing.Content = new ByteArrayContent(request.Body);
            outgoing.Content.Headers.TryAddWithoutValidation("Content-Type", "application/json");
        }
        request.Sent = true;
        try
        {
            using HttpResponseMessage response = await http.SendAsync(outgoing, HttpCompletionOption.ResponseHeadersRead, limit).ConfigureAwait(false);
            return await Read(request, tried, response, key, limit).ConfigureAwait(false);
        }
        catch (Exception e) when (e is HttpRequestException or IOException || e is OperationCanceledException && !limit.IsCancellationRequested)
        {
            throw new BotaApiException(ErrorKind.Transport, tried.Status, tried.Headers, null, e);
        }
    }

    private async Task<Result> Read(Request request, Attempt tried, HttpResponseMessage response, string key, CancellationToken limit)
    {
        int status = tried.Status = (int)response.StatusCode;
        Dictionary<string, IReadOnlyList<string>> received = new(StringComparer.OrdinalIgnoreCase);
        foreach (KeyValuePair<string, HeaderStringValues> entry in response.Headers.NonValidated.Concat(response.Content.Headers.NonValidated)) received[entry.Key] = [.. entry.Value];
        Headers headers = tried.Headers = received.GroupBy(entry => Scrubbed(entry.Key, key), StringComparer.OrdinalIgnoreCase)
            .ToDictionary(group => group.Key, IReadOnlyList<string> (group) => [.. group.SelectMany(entry => entry.Value).Select(value => Scrubbed(value, key))], StringComparer.OrdinalIgnoreCase);
        string header(string name) => received.TryGetValue(name, out IReadOnlyList<string>? values) ? string.Join(", ", values) : "";
        tried.After = header("Retry-After");
        string coding = header("Content-Encoding").Trim();
        if (status is >= 300 and < 400) throw new BotaApiException(ErrorKind.Redirect, status, headers);
        if (coding.Length > 0 && !coding.Equals("identity", StringComparison.OrdinalIgnoreCase))
        {
            tried.Blocked = true;
            throw new BotaApiException(ErrorKind.InvalidResponse, status, headers);
        }
        if (request.IsEmpty(status)) return new Result(status, headers, null);
        string type = header("Content-Type").Split(';')[0].Trim().ToLowerInvariant();
        if (type != "application/json" && !type.EndsWith("+json", StringComparison.Ordinal)) throw new BotaApiException(ErrorKind.InvalidResponse, status, headers);

        using MemoryStream read = new();
        Stream body = await response.Content.ReadAsStreamAsync(limit).ConfigureAwait(false);
        byte[] part = new byte[16 << 10];
        for (int size; (size = await body.ReadAsync(part, limit).ConfigureAwait(false)) > 0;)
        {
            if (read.Length + size > maxResponse) throw new BotaApiException(ErrorKind.ResponseTooLarge, status, headers);
            read.Write(part, 0, size);
        }
        if (!Parsed(read.ToArray(), out JsonNode? json)) throw new BotaApiException(ErrorKind.InvalidResponse, status, headers);
        if (status is < 200 or > 299) throw new BotaApiException(ErrorKind.Http, status, headers, ErrorBody(json, key));
        if (!request.Operation.Success.ContainsKey(status)) throw new BotaApiException(ErrorKind.InvalidResponse, status, headers, ErrorBody(json, key));
        if (json is not JsonObject answer) throw new BotaApiException(request.Paging ? ErrorKind.Pagination : ErrorKind.InvalidResponse, status, headers, ErrorBody(json, key));
        return new Result(status, headers, answer);
    }

    /// <summary>Reads one JSON value that is written in UTF-8.</summary>
    internal static bool Parsed(byte[] answer, out JsonNode? json)
    {
        json = null;
        try
        {
            string text = Operation.Utf8.GetString(answer);
            json = JsonNode.Parse(text.StartsWith('\ufeff') ? text[1..] : text, null, new JsonDocumentOptions { MaxDepth = 1000, AllowDuplicateProperties = false });
            return true;
        }
        catch (Exception e) when (e is JsonException or DecoderFallbackException)
        {
            return false;
        }
    }

    private static string Scrubbed(string text, string key) => text.Replace(key, Redacted, StringComparison.Ordinal).Replace(Uri.EscapeDataString(key), Redacted, StringComparison.OrdinalIgnoreCase);

    private static JsonNode? ErrorBody(JsonNode? json, string key)
    {
        try
        {
            return Scrubbed(json, key);
        }
        catch (InvalidOperationException)
        {
            return null;
        }
    }

    private static JsonNode? Scrubbed(JsonNode? json, string key) => json switch
    {
        JsonObject values => new JsonObject(values.DistinctBy(entry => Scrubbed(entry.Key, key)).Select(entry => KeyValuePair.Create(Scrubbed(entry.Key, key), Scrubbed(entry.Value, key)))),
        JsonArray list => new JsonArray([.. list.Select(item => Scrubbed(item, key))]),
        _ when json?.GetValueKind() == JsonValueKind.String => JsonValue.Create(Scrubbed(Text(json) ?? Redacted, key)),
        _ => json?.DeepClone(),
    };

    /// <summary>How long to wait before a read is sent again, or null when the failure is not one that may be temporary.</summary>
    private static TimeSpan? RetryDelay(BotaApiException failure, Attempt tried, int attempt)
    {
        TimeSpan? advised = RetryAfter(tried.After, DateTimeOffset.UtcNow);
        if (tried.Blocked || advised > TimeSpan.FromSeconds(10)) return null;
        bool temporary = failure.Kind switch
        {
            // A gateway can answer with a page that is not JSON.
            ErrorKind.Http or ErrorKind.InvalidResponse => failure.Status is 502 or 503 or 504 || failure.Status == 429 && advised is not null && failure.Code != "RATE_LIMIT_EXCEEDED",
            ErrorKind.Transport => failure.Status is 0 or 200 or 502 or 503 or 504,
            _ => false,
        };
        if (!temporary) return null;
        // Half of the wait is random, so that clients that fail together do not all come back together.
        int half = 100 << attempt;
        TimeSpan own = TimeSpan.FromMilliseconds(half + RandomNumberGenerator.GetInt32(half));
        return advised > own ? advised : own;
    }

    /// <summary>Reads a number of seconds or an HTTP date, or gives null.</summary>
    internal static TimeSpan? RetryAfter(string text, DateTimeOffset now)
    {
        if (Digits().IsMatch(text)) return TimeSpan.FromSeconds(text.Length > 9 ? 999_999_999 : int.Parse(text, CultureInfo.InvariantCulture));
        if (!DateTimeOffset.TryParseExact(text, "ddd, dd MMM yyyy HH:mm:ss 'GMT'", CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out DateTimeOffset at)) return null;
        return at > now ? at - now : TimeSpan.Zero;
    }

    [GeneratedRegex(@"^[\x21-\x7e]{1,8192}\z")]
    private static partial Regex Key();

    [GeneratedRegex(@"^(?<scheme>https?)://(?<authority>(?<host>\[[0-9a-f:.]+\]|[a-z0-9._-]+)(:[0-9]{1,5})?)(?<path>/.*)\z", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex Address();

    [GeneratedRegex(@"%2e|%2f|%5c|[^\x21-\x7e]|[?#\\]", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex RefusedInAddress();

    [GeneratedRegex(@"^(localhost|127(\.[0-9]{1,3}){3}|\[::1\])\z", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex Loopback();

    [GeneratedRegex(@"^[0-9]+\z")]
    private static partial Regex Digits();
}

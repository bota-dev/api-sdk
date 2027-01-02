using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading;
using System.Threading.Tasks;

namespace Bota.Api.Tests;

/// <summary>What the tests share.</summary>
internal static class Support
{
    internal const string Key = "sk_test_synthetic";

    internal static void Check(bool right, object? message)
    {
        if (!right) throw new InvalidOperationException($"{message}");
    }

    internal static void Same<T>(T got, T want, object? name) => Check(EqualityComparer<T>.Default.Equals(got, want), $"{name}:\n got {got}\nwant {want}");

    internal static void SameJson(JsonNode? got, JsonNode? want, object? name) => Check(JsonNode.DeepEquals(got, want), $"{name}:\n got {got?.ToJsonString()}\nwant {want?.ToJsonString()}");

    internal static async Task<BotaApiException> Fails(ErrorKind kind, Func<Task> call)
    {
        try
        {
            await call();
        }
        catch (BotaApiException e)
        {
            Same(e.Kind, kind, e);
            return e;
        }
        throw new InvalidOperationException($"no exception, want {kind}");
    }

    /// <summary>The folder packages/dotnet.</summary>
    internal static string Root { get; } = FindRoot();

    private static string FindRoot()
    {
        string? folder = AppContext.BaseDirectory;
        while (folder is not null && !File.Exists(Path.Combine(folder, "generate.mjs"))) folder = Path.GetDirectoryName(folder);
        return folder ?? throw new InvalidOperationException("run the tests from the repository");
    }

    internal static JsonObject Contract(string name) => (JsonObject)JsonNode.Parse(File.ReadAllBytes(Path.Combine(Root, "../../contract", name)))!;

    internal static string Text(this JsonNode? node) => node!.GetValue<string>();

    internal static string Snake<T>(T value) => JsonNamingPolicy.SnakeCaseLower.ConvertName($"{value}");

    internal static BotaApiClient Client(Func<HttpRequestMessage, Answer> answer) => Client(answer, new BotaApiClientOptions { ApiKey = Key });

    internal static BotaApiClient Client(Func<HttpRequestMessage, Answer> answer, BotaApiClientOptions options) => new(new BotaApiClientOptions
    {
        ApiKey = options.ApiKey,
        CredentialProvider = options.CredentialProvider,
        MaxResponseBytes = options.MaxResponseBytes,
        Timeout = options.Timeout,
        MaxRetries = options.MaxRetries,
        HttpHandler = new Fake(answer),
    });

    internal static Answer Unused(HttpRequestMessage request) => throw new InvalidOperationException("nothing may be sent");

    internal static byte[]? Sent(HttpRequestMessage request)
    {
        if (request.Content is null) return null;
        using MemoryStream body = new();
        request.Content.CopyTo(body, null, CancellationToken.None);
        return body.ToArray();
    }

    internal static JsonNode? SentJson(HttpRequestMessage request) => Sent(request) is { } body ? JsonNode.Parse(body) : null;
}

/// <summary>An answer without a network.</summary>
internal sealed record Answer(int Status, byte[] Body)
{
    internal Answer(int status, string body)
        : this(status, Encoding.UTF8.GetBytes(body))
    {
    }

    internal Dictionary<string, string> Headers { get; init; } = new(StringComparer.OrdinalIgnoreCase) { ["Content-Type"] = "application/json" };

    /// <summary>Breaks the answer off after the body.</summary>
    internal Exception? Cut { get; init; }

    /// <summary>Fails the whole attempt.</summary>
    internal Exception? Lost { get; init; }

    /// <summary>Never answers.</summary>
    internal bool Silent { get; init; }

    internal Answer With(string name, string? value)
    {
        Dictionary<string, string> changed = new(Headers, StringComparer.OrdinalIgnoreCase);
        if (value is null) changed.Remove(name);
        else changed[name] = value;
        return this with { Headers = changed };
    }
}

internal sealed class Fake(Func<HttpRequestMessage, Answer> answers) : HttpMessageHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        Answer answer = answers(request);
        if (answer.Silent) await Task.Delay(Timeout.Infinite, cancellationToken);
        if (answer.Lost is not null) throw answer.Lost;
        HttpResponseMessage response = new((HttpStatusCode)answer.Status) { Content = new StreamContent(new CutStream(answer.Body, answer.Cut)) };
        foreach ((string name, string value) in answer.Headers)
        {
            if (!response.Headers.TryAddWithoutValidation(name, value)) response.Content.Headers.TryAddWithoutValidation(name, value);
        }
        return response;
    }

    private sealed class CutStream(byte[] body, Exception? cut) : MemoryStream(body)
    {
        public override ValueTask<int> ReadAsync(Memory<byte> buffer, CancellationToken cancellationToken = default) =>
            cut is not null && Position == Length ? ValueTask.FromException<int>(cut) : base.ReadAsync(buffer, cancellationToken);
    }
}

/// <summary>A small HTTP server that shows a request exactly as it was sent.</summary>
internal sealed class Server : IDisposable
{
    internal sealed record Request(string Method, string Target, Dictionary<string, string> Headers, byte[] Body);

    private readonly TcpListener listener = new(IPAddress.Loopback, 0);

    internal Server(Func<Request, NetworkStream, Task> answer)
    {
        listener.Start();
        _ = Accept(answer);
    }

    internal string Address => $"http://127.0.0.1:{((IPEndPoint)listener.LocalEndpoint).Port}";

    public void Dispose() => listener.Dispose();

    private async Task Accept(Func<Request, NetworkStream, Task> answer)
    {
        try
        {
            while (true) _ = Serve(await listener.AcceptTcpClientAsync(), answer);
        }
        catch (Exception e) when (e is SocketException or ObjectDisposedException or InvalidOperationException)
        {
            // The server was stopped.
        }
    }

    private static async Task Serve(TcpClient client, Func<Request, NetworkStream, Task> answer)
    {
        using (client)
        {
            try
            {
                NetworkStream stream = client.GetStream();
                StringBuilder head = new();
                byte[] one = new byte[1];
                while (!head.ToString().EndsWith("\r\n\r\n", StringComparison.Ordinal))
                {
                    if (await stream.ReadAsync(one) == 0) return;
                    head.Append((char)one[0]);
                }
                string[] lines = head.ToString().Split("\r\n", StringSplitOptions.RemoveEmptyEntries);
                string[] first = lines[0].Split(' ');
                Dictionary<string, string> headers = lines.Skip(1).Select(line => line.Split(": ", 2)).ToDictionary(pair => pair[0], pair => pair[1], StringComparer.OrdinalIgnoreCase);
                byte[] body = new byte[headers.TryGetValue("Content-Length", out string? length) ? int.Parse(length, null) : 0];
                await stream.ReadExactlyAsync(body);
                await answer(new Request(first[0], first[1], headers, body), stream);
            }
            catch (IOException)
            {
                // The client closed the connection.
            }
        }
    }

    internal static async Task Reply(NetworkStream stream, int status, string? body, string type = "application/json", string more = "")
    {
        byte[] bytes = Encoding.UTF8.GetBytes(body ?? "");
        string head = $"HTTP/1.1 {status} Synthetic\r\n{(body is null ? "" : $"Content-Type: {type}\r\n")}{(status == 204 ? "" : $"Content-Length: {bytes.Length}\r\n")}{more}Connection: close\r\n\r\n";
        await stream.WriteAsync(Encoding.Latin1.GetBytes(head));
        await stream.WriteAsync(bytes);
    }
}

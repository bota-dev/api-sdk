using System;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;

namespace Bota.Api;

/// <summary>Settings of a client. Give either a key or a credential provider.</summary>
public sealed class BotaApiClientOptions
{
    /// <summary>The API key that is sent with every call. Keep it on a server that you control.</summary>
    public string? ApiKey { get; init; }

    /// <summary>Asks for the key before every attempt, for a key that changes while the program runs.</summary>
    public Func<CancellationToken, ValueTask<string>>? CredentialProvider { get; init; }

    /// <summary>Another address of the API. It must use https and end in /v1.</summary>
    public string BaseUrl { get; init; } = "https://api.bota.dev/v1";

    /// <summary>Also allows an http address on this computer, for a local test server.</summary>
    public bool AllowLoopbackHttp { get; init; }

    /// <summary>
    /// Sends the calls through your handler, for example to use a proxy. Turn AllowAutoRedirect off in it. The client does not
    /// dispose it. Without this, calls use no proxy from the system settings and keep no cookies.
    /// </summary>
    public HttpMessageHandler? HttpHandler { get; init; }

    /// <summary>The largest answer that is read. It is 8 MiB unless set, and at most 64 MiB.</summary>
    public int MaxResponseBytes { get; init; } = 8 << 20;

    /// <summary>The time limit of every call. It is 30 seconds unless set, and at most 120 seconds.</summary>
    public TimeSpan Timeout { get; init; } = TimeSpan.FromSeconds(30);

    /// <summary>How often a read is sent again after a failure that may be temporary: 0 to 2, and 2 unless set.</summary>
    public int MaxRetries { get; init; } = Core.MaximumRetries;
}

/// <summary>Settings of one call. What is not set stays as the client has it.</summary>
public sealed class RequestOptions
{
    /// <summary>
    /// Limits the whole call: getting the key, every attempt, the waits between them, and every page. At most 120 seconds.
    /// </summary>
    public TimeSpan? Timeout { get; init; }

    /// <summary>
    /// How often a read is sent again after a failure that may be temporary: 0 to 2. For a method that the table of operations
    /// does not mark as retried, only 0 is allowed.
    /// </summary>
    public int? MaxRetries { get; init; }

    /// <summary>After how many pages a method that gives pages stops with an error. It is 100 unless set.</summary>
    public int? MaxPages { get; init; }

    /// <summary>After how many items a method that gives pages stops with an error. It is 10000 unless set.</summary>
    public int? MaxItems { get; init; }
}

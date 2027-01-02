using System;
using System.Collections.Generic;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Bota.Api;

/// <summary>What went wrong in a failed call.</summary>
public enum ErrorKind
{
    /// <summary>A value or option is not allowed. Nothing was sent.</summary>
    InvalidInput,
    /// <summary>There is no usable API key, or the credential provider failed.</summary>
    Credentials,
    /// <summary>The cancellation token was cancelled.</summary>
    Aborted,
    /// <summary>The time limit of the call passed.</summary>
    Deadline,
    /// <summary>The connection failed.</summary>
    Transport,
    /// <summary>The answer was a redirect, which is never followed.</summary>
    Redirect,
    /// <summary>The answer is not one that the API describes.</summary>
    InvalidResponse,
    /// <summary>The answer is larger than the client may read.</summary>
    ResponseTooLarge,
    /// <summary>The API answered with an error. See the status, code and message of the API.</summary>
    Http,
    /// <summary>Paging stopped at a limit, or the next cursor is missing or repeated.</summary>
    Pagination,
}

/// <summary>Whether a failed write may have taken effect.</summary>
public enum Outcome
{
    /// <summary>The write was not sent.</summary>
    NotSubmitted,
    /// <summary>The write was sent, so it may have taken effect. Look at the current state before you send it again.</summary>
    Unknown,
}

/// <summary>The exception of every failed call, also of a cancelled one. Its message never holds the key, the address or a text of the API.</summary>
public sealed partial class BotaApiException : Exception
{
    internal BotaApiException(ErrorKind kind, int status = 0, IReadOnlyDictionary<string, IReadOnlyList<string>>? headers = null, JsonNode? body = null, Exception? cause = null)
        : base(Describe(kind, status, Text(body, "code")), cause)
    {
        Kind = kind;
        Status = status;
        Headers = headers;
        Body = body;
    }

    /// <summary>What went wrong.</summary>
    public ErrorKind Kind { get; }

    /// <summary>The HTTP status, or 0 when there was no answer.</summary>
    public int Status { get; }

    /// <summary>The error code of the API, or null.</summary>
    public string? Code => Text(Body, "code");

    /// <summary>The name of the input that the API refused, or null.</summary>
    public string? Param => Text(Body, "param");

    /// <summary>The message of the API, or null. It can hold customer data.</summary>
    public string? ApiMessage => Text(Body, "message");

    /// <summary>Names the request when you ask Bota for help, or null.</summary>
    public string? RequestId => Text(Body, "request_id") ?? (Headers is not null && Headers.TryGetValue("X-Request-Id", out var values) && values.Count > 0 ? values[0] : null);

    /// <summary>Whether a write may have taken effect, or null for a read.</summary>
    public Outcome? Outcome { get; internal set; }

    /// <summary>The headers of the answer, or null when there was none.</summary>
    public IReadOnlyDictionary<string, IReadOnlyList<string>>? Headers { get; }

    /// <summary>The answer of the API, or null when there was none that is JSON.</summary>
    public JsonNode? Body { get; }

    private static string? Text(JsonNode? body, string name) =>
        body is JsonObject answer && answer["error"] is JsonObject error && error[name] is JsonValue value && value.GetValueKind() == JsonValueKind.String ? value.GetValue<string>() : null;

    private static string Describe(ErrorKind kind, int status, string? code)
    {
        string text = kind switch
        {
            ErrorKind.InvalidInput => "the input is not valid",
            ErrorKind.Credentials => "a valid API key is required",
            ErrorKind.Aborted => "the call was cancelled",
            ErrorKind.Deadline => "the time limit of the call passed",
            ErrorKind.Transport => "the connection to the API failed",
            ErrorKind.Redirect => "the API answered with a redirect",
            ErrorKind.InvalidResponse => "the API answer is not valid",
            ErrorKind.ResponseTooLarge => "the API answer is too large",
            ErrorKind.Http => "the API answered with an error",
            _ => "paging stopped at a limit or at an unusable cursor",
        };
        return "bota: " + text + (status == 0 ? "" : $" (status {status}{(code is not null && ShownCode().IsMatch(code) ? ", code " + code : "")})");
    }

    [GeneratedRegex(@"^[A-Za-z0-9_.-]{1,64}\z")]
    private static partial Regex ShownCode();
}

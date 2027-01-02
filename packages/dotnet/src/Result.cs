using System.Collections.Generic;
using System.Text.Json.Nodes;

namespace Bota.Api;

/// <summary>A successful answer of the API.</summary>
public class Result
{
    internal Result(int status, IReadOnlyDictionary<string, IReadOnlyList<string>> headers, JsonObject? json)
    {
        Status = status;
        Headers = headers;
        Json = json;
    }

    /// <summary>The HTTP status.</summary>
    public int Status { get; }

    /// <summary>The headers of the answer. The names can be in any case.</summary>
    public IReadOnlyDictionary<string, IReadOnlyList<string>> Headers { get; }

    /// <summary>The whole answer, with fields that a later version of the API may add, or null when it has no body.</summary>
    public JsonObject? Json { get; }

    /// <summary>Shows only the status, because an answer can hold customer data and secrets.</summary>
    public override string ToString() => $"Result {{ Status = {Status} }}";
}

/// <summary>A successful answer of the API with data.</summary>
/// <typeparam name="T">The type of the data.</typeparam>
public sealed class Result<T> : Result
{
    internal Result(Result answer, T data)
        : base(answer.Status, answer.Headers, answer.Json) => Data = data;

    /// <summary>The fields that this version of the client knows.</summary>
    public T Data { get; }
}

using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace Bota.Api.Models;

/// <summary>
/// One JSON object of the API with properties for the fields that this version knows. They read and change the object in
/// <see cref="Json"/>, which also has every other field. Not safe for changes from several threads.
/// </summary>
public abstract class Model
{
    private protected Model(JsonObject json)
    {
        ArgumentNullException.ThrowIfNull(json);
        Json = json;
    }

    /// <summary>The object itself, to read or add a field that this version does not know, or to tell null from missing.</summary>
    public JsonObject Json { get; }

    /// <summary>Shows only the names of the fields, because the values can be customer data or secrets.</summary>
    public override string ToString() => $"{GetType().Name} {{ {string.Join(", ", Json.Select(entry => entry.Key))} }}";

    private protected T? Get<T>(string name, Func<JsonNode, T> read)
        where T : class => Json[name] is { } value ? Checked(name, value, read) : null;

    private protected T? GetValue<T>(string name, Func<JsonNode, T> read)
        where T : struct => Json[name] is { } value ? Checked(name, value, read) : null;

    private T Checked<T>(string name, JsonNode value, Func<JsonNode, T> read)
    {
        try
        {
            return read(value);
        }
        catch (Exception e) when (e is InvalidOperationException or FormatException or OverflowException)
        {
            throw new InvalidOperationException($"{GetType().Name}.{name} has another type than described", e);
        }
    }

    /// <summary>Sets a field of a body. Null is sent as null.</summary>
    private protected void Set(string name, JsonNode? value) => Json[name] = value;

    /// <summary>Sets a query value. Null leaves it out.</summary>
    private protected void Put(string name, JsonNode? value)
    {
        if (value is null) Json.Remove(name);
        else Json[name] = value;
    }
}

/// <summary>Reads the value of one field.</summary>
internal static class Read
{
    private static JsonNode When(JsonNode value, JsonValueKind kind) => value.GetValueKind() == kind ? value : throw new InvalidOperationException($"unexpected {value.GetValueKind()}");

    internal static string String(JsonNode value) => When(value, JsonValueKind.String).GetValue<string>();

    internal static long Integer(JsonNode value) => long.Parse(When(value, JsonValueKind.Number).ToJsonString(), NumberStyles.AllowLeadingSign, CultureInfo.InvariantCulture);

    internal static double Number(JsonNode value) => double.Parse(When(value, JsonValueKind.Number).ToJsonString(), NumberStyles.Float, CultureInfo.InvariantCulture);

    internal static bool Boolean(JsonNode value) => value.GetValueKind() == JsonValueKind.True || When(value, JsonValueKind.False) is null;

    internal static ExactNumber Exact(JsonNode value) => new(value.GetValueKind() == JsonValueKind.String ? value.GetValue<string>() : When(value, JsonValueKind.Number).ToJsonString());

    internal static JsonNode Json(JsonNode value) => value;

    internal static JsonObject Object(JsonNode value) => (JsonObject)When(value, JsonValueKind.Object);

    internal static Func<JsonNode, IReadOnlyList<T>> List<T>(Func<JsonNode, T> read) => value => [.. ((JsonArray)When(value, JsonValueKind.Array)).Select(item => read(item ?? throw new InvalidOperationException("unexpected null")))];

    internal static Func<JsonNode, IReadOnlyDictionary<string, T>> Map<T>(Func<JsonNode, T> read) => value =>
        Object(value).ToDictionary(entry => entry.Key, entry => read(entry.Value ?? throw new InvalidOperationException("unexpected null")));
}

/// <summary>Writes the value of one field.</summary>
internal static class Write
{
    /// <summary>JSON that is already part of another object is copied, because it can have only one parent.</summary>
    internal static JsonNode? Json(JsonNode? value) => value?.Parent is null ? value : value.DeepClone();

    internal static JsonNode? Model(Model? value) => Json(value?.Json);

    internal static JsonNode? List<T>(IReadOnlyList<T>? values, Func<T, JsonNode?> write) => values is null ? null : new JsonArray([.. values.Select(write)]);
}

/// <summary>A number that the API sends either as a number or, to keep every digit, as text.</summary>
public readonly record struct ExactNumber
{
    private readonly string? text;

    internal ExactNumber(string text) => this.text = text;

    /// <summary>The number as an integer.</summary>
    /// <exception cref="FormatException">It is not one.</exception>
    public long ToInt64() => long.Parse(ToString(), NumberStyles.AllowLeadingSign, CultureInfo.InvariantCulture);

    /// <summary>The nearest double. It can be NaN when the API sent "NaN".</summary>
    public double ToDouble() => double.Parse(ToString(), NumberStyles.Float, CultureInfo.InvariantCulture);

    /// <summary>The number exactly as the API sent it.</summary>
    public override string ToString() => text ?? "0";
}

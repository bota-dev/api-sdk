using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Bota.Api;

/// <summary>One line of the generated table of what the client can send. See contract/operations.json.</summary>
internal sealed class Operation
{
    internal static readonly UTF8Encoding Utf8 = new(false, true);

    internal static readonly IReadOnlyDictionary<string, Operation> Table = ReadTable();

    private readonly string path;
    private readonly string body;
    private readonly Parameter[] parameters;

    internal string Method { get; }

    internal bool Retry { get; }

    /// <summary>What a successful status holds: json or empty.</summary>
    internal IReadOnlyDictionary<int, string> Success { get; }

    internal Cursor? Page { get; }

    internal sealed record Cursor(string Parameter, string Next, string More, string Items);

    private sealed record Parameter(bool InPath, string Name, bool Required, Rule Rule);

    private static Dictionary<string, Operation> ReadTable()
    {
        using Stream file = typeof(Operation).Assembly.GetManifestResourceStream("operations.json")!;
        using JsonDocument table = JsonDocument.Parse(file);
        return table.RootElement.EnumerateObject().ToDictionary(entry => entry.Name, entry => new Operation(entry.Value));
    }

    private static string Text(JsonElement entry, string name) => entry.GetProperty(name).GetString()!;

    private Operation(JsonElement entry)
    {
        Method = Text(entry, "method");
        path = Text(entry, "path");
        body = Text(entry, "body");
        Retry = entry.GetProperty("retry").GetBoolean();
        Success = entry.GetProperty("success").EnumerateObject().ToDictionary(item => int.Parse(item.Name, CultureInfo.InvariantCulture), item => item.Value.GetString()!);
        parameters = [.. entry.GetProperty("parameters").EnumerateArray().Select(item =>
            new Parameter(Text(item, "in") == "path", Text(item, "name"), item.GetProperty("required").GetBoolean(), new Rule(item.GetProperty("schema"))))];
        if (entry.TryGetProperty("pagination", out JsonElement page))
        {
            Page = new Cursor(Text(page, "cursor_param"), Text(page, "next_cursor_field"), Text(page, "has_more_field"), Text(page, "items_field"));
        }
    }

    /// <summary>Gives the path and query of a call, or null when the description does not allow the input.</summary>
    internal string? Target(JsonObject pathValues, JsonObject queryValues, bool hasBody)
    {
        if (body == "none" && hasBody || body == "required" && !hasBody) return null;
        string route = path;
        StringBuilder search = new();
        int used = 0;
        foreach (Parameter parameter in parameters)
        {
            if (!(parameter.InPath ? pathValues : queryValues).TryGetPropertyValue(parameter.Name, out JsonNode? value))
            {
                if (parameter.Required) return null;
                continue;
            }
            used++;
            if (Scalar(value) is not { } given || !parameter.Rule.Allows(given)) return null;
            string text = given switch { string words => words, bool flag => flag ? "true" : "false", _ => NumberText((double)given) };
            string escaped = Uri.EscapeDataString(text);
            if (!parameter.InPath)
            {
                search.Append(search.Length == 0 ? '?' : '&').Append(Uri.EscapeDataString(parameter.Name)).Append('=')
                    .Append(escaped.Replace("%20", "+", StringComparison.Ordinal).Replace("%2A", "*", StringComparison.Ordinal).Replace("~", "%7E", StringComparison.Ordinal));
                continue;
            }
            if (text is "" or "." or "..") return null;
            foreach (char kept in "!'()*") escaped = escaped.Replace(Uri.HexEscape(kept), kept.ToString(), StringComparison.Ordinal);
            route = route.Replace("{" + parameter.Name + "}", escaped, StringComparison.Ordinal);
        }
        return used == pathValues.Count + queryValues.Count ? route + search : null;
    }

    /// <summary>Gives a string, bool or double, or null for any other value.</summary>
    private static object? Scalar(JsonNode? value)
    {
        switch (value?.GetValueKind())
        {
            case JsonValueKind.String:
                string text = value.GetValue<string>();
                return WellFormed(text) ? text : null;
            case JsonValueKind.True or JsonValueKind.False:
                return value.GetValueKind() == JsonValueKind.True;
            case JsonValueKind.Number:
                return double.Parse(value.ToJsonString(), NumberStyles.Float, CultureInfo.InvariantCulture);
            default:
                return null;
        }
    }

    /// <summary>Tells whether a text has no half of a surrogate pair, which .NET would silently replace.</summary>
    internal static bool WellFormed(string text)
    {
        for (int index = 0; index < text.Length; index++)
        {
            if (!char.IsSurrogate(text[index])) continue;
            if (index + 1 == text.Length || !char.IsSurrogatePair(text[index], text[index + 1])) return false;
            index++;
        }
        return true;
    }

    /// <summary>Writes a number as JavaScript and the shared cases do.</summary>
    internal static string NumberText(double value)
    {
        if (value == 0) return "0";
        // The shortest digits that give the same number, and the place of the decimal point.
        string[] parts = Math.Abs(value).ToString("E16", CultureInfo.InvariantCulture).Split('E');
        for (int precision = 0; precision < 17; precision++)
        {
            string shorter = Math.Abs(value).ToString("E" + precision.ToString(CultureInfo.InvariantCulture), CultureInfo.InvariantCulture);
            if (double.Parse(shorter, CultureInfo.InvariantCulture) != Math.Abs(value)) continue;
            parts = shorter.Split('E');
            break;
        }
        string digits = parts[0].Replace(".", "", StringComparison.Ordinal).TrimEnd('0');
        int exponent = int.Parse(parts[1], CultureInfo.InvariantCulture);
        string text = exponent switch
        {
            >= 21 or < -6 => digits[0] + (digits.Length > 1 ? "." + digits[1..] : "") + "e" + (exponent < 0 ? "-" : "+") + Math.Abs(exponent).ToString(CultureInfo.InvariantCulture),
            < 0 => "0." + new string('0', -exponent - 1) + digits,
            _ when digits.Length <= exponent + 1 => digits.PadRight(exponent + 1, '0'),
            _ => digits[..(exponent + 1)] + "." + digits[(exponent + 1)..],
        };
        return value < 0 ? "-" + text : text;
    }

    /// <summary>What the description allows as a path or query value.</summary>
    private sealed class Rule
    {
        private const double SafeInteger = (1L << 53) - 1;

        private readonly string[] types;
        private readonly object[] allowed;
        private readonly double minimum;
        private readonly double maximum;
        private readonly int minLength;
        private readonly int maxLength;
        private readonly Regex? pattern;
        private readonly Rule[] all;
        private readonly Rule[] any;

        internal Rule(JsonElement schema)
        {
            bool typed = schema.TryGetProperty("type", out JsonElement kind);
            if (!typed) types = [];
            else if (kind.ValueKind == JsonValueKind.String) types = [kind.GetString()!];
            else types = [.. kind.EnumerateArray().Select(item => item.GetString()!)];
            allowed = schema.TryGetProperty("enum", out JsonElement values) ? [.. values.EnumerateArray().Select(Plain)] : schema.TryGetProperty("const", out JsonElement only) ? [Plain(only)] : [];
            minimum = schema.TryGetProperty("minimum", out JsonElement least) ? least.GetDouble() : double.NegativeInfinity;
            maximum = schema.TryGetProperty("maximum", out JsonElement most) ? most.GetDouble() : double.PositiveInfinity;
            minLength = schema.TryGetProperty("minLength", out JsonElement shortest) ? shortest.GetInt32() : 0;
            maxLength = schema.TryGetProperty("maxLength", out JsonElement longest) ? longest.GetInt32() : int.MaxValue;
            pattern = schema.TryGetProperty("pattern", out JsonElement form) ? new Regex(form.GetString()!, RegexOptions.CultureInvariant) : null;
            all = Parts(schema, "allOf");
            any = Parts(schema, "anyOf");
        }

        private static object Plain(JsonElement value) => value.ValueKind == JsonValueKind.String ? value.GetString()! : value.ValueKind == JsonValueKind.Number ? value.GetDouble() : value.GetBoolean();

        private static Rule[] Parts(JsonElement schema, string name) => schema.TryGetProperty(name, out JsonElement parts) ? [.. parts.EnumerateArray().Select(part => new Rule(part))] : [];

        internal bool Allows(object value)
        {
            string[] kinds;
            switch (value)
            {
                case string text:
                    kinds = ["string"];
                    if (text.Length < minLength || text.Length > maxLength || pattern?.IsMatch(text) == false) return false;
                    break;
                case double number:
                    kinds = number == Math.Truncate(number) ? ["number", "integer"] : ["number"];
                    if (Math.Abs(number) > SafeInteger || number < minimum || number > maximum) return false;
                    break;
                default:
                    kinds = ["boolean"];
                    break;
            }
            return (types.Length == 0 || types.Intersect(kinds).Any()) && (allowed.Length == 0 || allowed.Contains(value)) && Array.TrueForAll(all, part => part.Allows(value))
                && (any.Length == 0 || Array.Exists(any, part => part.Allows(value)));
        }
    }
}

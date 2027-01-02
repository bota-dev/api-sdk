using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading;
using System.Threading.Tasks;
using Bota.Api.Models;
using static Bota.Api.Tests.Support;

namespace Bota.Api.Tests;

/// <summary>Calls every generated method with the examples that hold every described field.</summary>
public static class MethodsTests
{
    private static string Pascal(string name) => string.Concat(name.Split('_').Select(word => char.ToUpperInvariant(word[0]) + word[1..]));

    private static PropertyInfo Property(Type type, string name) => type.GetProperty(Pascal(name)) ?? throw new InvalidOperationException($"{type.Name} has no property for {name}");

    /// <summary>Checks that the properties give everything that the JSON holds.</summary>
    private static void Reads(object? value, JsonNode? json, string name)
    {
        switch (value)
        {
            case Model model:
                foreach ((string key, JsonNode? item) in json!.AsObject()) Reads(Property(model.GetType(), key).GetValue(model), item, name + "." + key);
                break;
            case null or JsonNode:
                SameJson((JsonNode?)value, json, name);
                break;
            case ExactNumber number:
                Same(number.ToString(), json!.GetValueKind() == JsonValueKind.String ? json.Text() : json.ToJsonString(), name);
                break;
            case IDictionary map:
                Same(map.Count, json!.AsObject().Count, name);
                foreach ((string key, JsonNode? item) in json.AsObject()) Reads(map[key], item, name + "." + key);
                break;
            case string text:
                Same(text, json.Text(), name);
                break;
            case IList list:
                Same(list.Count, json!.AsArray().Count, name);
                for (int index = 0; index < list.Count; index++) Reads(list[index], json[index], $"{name}[{index}]");
                break;
            default:
                SameJson(JsonSerializer.SerializeToNode(value), json, name);
                break;
        }
    }

    /// <summary>Builds a model only through its properties.</summary>
    private static object Built(Type type, JsonObject json)
    {
        object source = Activator.CreateInstance(type, json)!;
        object target = Activator.CreateInstance(type)!;
        foreach ((string key, _) in json)
        {
            PropertyInfo property = Property(type, key);
            property.SetValue(target, Rebuilt(property.GetValue(source)));
        }
        return target;
    }

    private static object Query(Type type, JsonObject values)
    {
        object query = Activator.CreateInstance(type)!;
        foreach ((string key, JsonNode? value) in values)
        {
            PropertyInfo property = Property(type, key);
            property.SetValue(query, value.Deserialize(property.PropertyType));
            Reads(property.GetValue(query), value, key);
        }
        return query;
    }

    private static object? Rebuilt(object? value)
    {
        if (value is Model model) return Built(model.GetType(), model.Json);
        if (value is JsonNode or string || value is not IList list || list.Count == 0) return value;
        Array items = Array.CreateInstance(list[0]!.GetType(), list.Count);
        for (int index = 0; index < list.Count; index++) items.SetValue(Rebuilt(list[index]), index);
        return items;
    }

    private static object?[] Arguments(MethodInfo call, JsonObject entry, JsonObject first, JsonNode? body)
    {
        Queue<JsonNode> path = new(entry["parameters"]!.AsArray().Where(item => item!["in"].Text() == "path").Select(item => first["input"]!["path"]![item!["name"].Text()]!));
        return [.. call.GetParameters().Select(parameter =>
        {
            Type type = parameter.ParameterType;
            if (path.Count > 0) return type == typeof(string) ? path.Dequeue().Text() : (object)(long)path.Dequeue();
            if (type == typeof(CancellationToken)) return CancellationToken.None;
            if (type == typeof(RequestOptions)) return null;
            if (type.Name.EndsWith("Query", StringComparison.Ordinal)) return Query(type, first["input"]!["query"]!.AsObject());
            return body is null ? null : type == typeof(JsonObject) ? body : Built(type, body.AsObject());
        })];
    }

    public static async Task TestEveryMethodKeepsEveryField()
    {
        JsonArray samples = Contract("samples.json")["operations"]!.AsArray();
        JsonArray table = Contract("operations.json")["supported"]!.AsArray();
        // The first shared case of an operation has every parameter.
        Dictionary<string, JsonObject> cases = Contract("cases.json")["calls"]!.AsArray().Cast<JsonObject>().DistinctBy(item => item["operationId"].Text()).ToDictionary(item => item["operationId"].Text());
        Same(samples.Count, table.Count, "operations");
        Same(Operation.Table.Count, table.Count, "operations");
        int bodies = 0;
        int answers = 0;
        int paged = 0;
        foreach ((JsonObject entry, JsonObject sample) in table.Cast<JsonObject>().Zip(samples.Cast<JsonObject>()))
        {
            string title = $"{entry["group"]}.{entry["name"]}";
            JsonObject first = cases[entry["operationId"].Text()];
            string want = $"{first["sent"]!["method"]} {first["sent"]!["url"]}";
            JsonNode reply = sample["answers"]![0]!;
            string? sent = null;
            JsonNode? sentBody = null;
            using BotaApiClient client = Client(request =>
            {
                sent = $"{request.Method} {request.RequestUri!.AbsoluteUri}";
                sentBody = SentJson(request);
                return new Answer((int)reply["status"]!, reply["body"]?.ToJsonString() ?? "");
            });
            object owner = client;
            foreach (string part in entry["group"].Text().Split('.')) owner = Property(owner.GetType(), part).GetValue(owner)!;
            MethodInfo call = owner.GetType().GetMethod(Pascal(entry["name"].Text()) + "Async")!;
            async Task<Result> invoke(JsonNode? body)
            {
                Task running = (Task)call.Invoke(owner, Arguments(call, entry, first, body))!;
                await running;
                return (Result)running.GetType().GetProperty("Result")!.GetValue(running)!;
            }

            JsonNode? body = null;
            foreach (JsonNode? item in sample["bodies"]!.AsArray())
            {
                bodies++;
                body = item;
                await invoke(item);
                Same(sent, want, title);
                SameJson(sentBody, item, title);
            }
            foreach (JsonNode? item in sample["answers"]!.AsArray())
            {
                answers++;
                reply = item!;
                Result result = await invoke(body);
                Same(sent, want, title);
                Same(result.Status, (int)item!["status"]!, title);
                SameJson(result.Json, item["body"], title);
                if (item["body"] is { } json) Reads(result.GetType().GetProperty("Data")!.GetValue(result), json, title);
            }
            if ((string?)entry["pagination"]?["style"] != "cursor") continue;
            paged++;
            reply = reply.DeepClone();
            reply["body"]![entry["pagination"]!["has_more_field"].Text()] = false;
            MethodInfo pages = owner.GetType().GetMethod(Pascal(entry["name"].Text()) + "PagesAsync")!;
            int count = 0;
            await foreach (Result page in (IAsyncEnumerable<Result>)pages.Invoke(owner, Arguments(pages, entry, first, null))!)
            {
                SameJson(page.Json, reply["body"], title);
                count++;
            }
            Same(count, 1, title);
            Same(sent, want, title);
        }
        Check(bodies >= 50 && answers >= 150 && paged == 8, $"{bodies} bodies, {answers} answers, {paged} paging methods");
        Console.WriteLine($"{table.Count} methods, {bodies} bodies, {answers} answers, {paged} paging methods");
    }

    public static void TestExactNumbers()
    {
        foreach (string text in (string[])["9223372036854775807", "\"9223372036854775807\"", "\"0.900\"", "0.900", "\"NaN\""])
        {
            ExactNumber number = new Recording((JsonObject)JsonNode.Parse($"{{\"file_size_bytes\":{text}}}")!).FileSizeBytes!.Value;
            Same(number.ToString(), text.Trim('"'), text);
            if (text.Contains("NaN", StringComparison.Ordinal)) Check(double.IsNaN(number.ToDouble()), text);
            if (text.Contains("922", StringComparison.Ordinal)) Same(number.ToInt64(), long.MaxValue, text);
        }
    }
}

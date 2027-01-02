using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Bota.Api.Models;
using static Bota.Api.Tests.Support;

namespace Bota.Api.Tests;

/// <summary>Compiles and runs the examples of the README, and checks that the README has the same lines.</summary>
public static class ReadmeTests
{
    /// <summary>Takes the place of the real console in the examples.</summary>
    private static class Console
    {
        internal static List<string?> Lines { get; } = [];

        internal static void WriteLine(string? text) => Lines.Add(text);
    }

    private static async Task Create(BotaApiClient client)
    {
        // README: first call
        Result<EndUserWrite> user = await client.EndUsers.CreateAsync(new EndUserCreateRequest { ExternalId = "customer-42" });
        Console.WriteLine(user.Data.Id);
        // README: end
    }

    private static async Task Pages(BotaApiClient client)
    {
        // README: pages
        await foreach (Result<EndUserListResponse> page in client.EndUsers.ListPagesAsync(new EndUsersListQuery { Limit = 100 }))
        {
            foreach (EndUser user in page.Data.Data ?? [])
            {
                Console.WriteLine(user.Id);
            }
        }
        // README: end
    }

    private static async Task Errors(BotaApiClient client)
    {
        // README: errors
        try
        {
            await client.Recordings.GetAsync("rec_unknown");
        }
        catch (BotaApiException e) when (e.Status == 404)
        {
            Console.WriteLine("no such recording: " + e.Code);
        }
        // README: end
    }

    private static int Webhook(byte[] body, Func<string, IEnumerable<string?>?> header, string secret)
    {
        // README: webhook
        if (!WebhookSignature.Verify(body, header, secret))
        {
            return 401;
        }
        // Store the event, then answer. The same event can arrive more than once.
        // README: end
        return 200;
    }

    public static async Task TestExamples()
    {
        using BotaApiClient first = Client(_ => new Answer(201, """{"id":"eu_1"}"""));
        using BotaApiClient second = Client(_ => new Answer(200, """{"data":[{"id":"eu_2"}],"has_more":false}"""));
        using BotaApiClient third = Client(_ => new Answer(404, """{"error":{"code":"resource_not_found"}}"""));
        await Create(first);
        await Pages(second);
        await Errors(third);
        Same(string.Join(", ", Console.Lines), "eu_1, eu_2, no such recording: resource_not_found", "the examples");
        Check(Webhook([], _ => null, "whsec_x") == 401 && Recording.StatusCompleted == "completed", "webhook");

        string readme = await File.ReadAllTextAsync(Path.Combine(Root, "README.md"));
        string[] parts = (await File.ReadAllTextAsync(Path.Combine(Root, "tests/ReadmeTests.cs"))).Split("        // README: ");
        int found = 0;
        for (int index = 1; index < parts.Length - 1; index += 2)
        {
            string example = string.Join("\n", parts[index].Split('\n').Skip(1).Select(line => line.Length > 8 ? line[8..] : line));
            Check(readme.Contains(example, StringComparison.Ordinal), "the README does not have:\n" + example);
            found++;
        }
        Same(found, 4, "examples");
    }
}

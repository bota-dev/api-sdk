# Bota API SDK for .NET

**Beta.** Names and behavior can change between versions, so install an exact version. Public versions are on the
[releases page](https://github.com/bota-dev/api-sdk/releases).

```sh
dotnet add package Bota.Api --version 0.1.0-beta.4
```

The client is in the namespace `Bota.Api` and its models are in `Bota.Api.Models`.

This MIT-licensed library calls the [Bota backend API](https://docs.bota.dev) from a server. It needs .NET 10 or later
and no other package. Package checks do not establish that it works with the live API.

```csharp
using BotaApiClient client = new(Environment.GetEnvironmentVariable("BOTA_API_KEY")!);
```

```csharp
Result<EndUserWrite> user = await client.EndUsers.CreateAsync(new EndUserCreateRequest { ExternalId = "customer-42" });
Console.WriteLine(user.Data.Id);
```

Use one client for the whole program, also from several threads.

## Methods

The client has one method for each of 121 customer operations, grouped by resource. They are generated from the
customer API description pinned in this repository. The
[table of customer operations](https://github.com/bota-dev/api-sdk/blob/main/contract/OPERATIONS.md) lists every
operation with its method name, and the 11 operations that have none.

- Path values are arguments. Query values and the body are objects with a property for each field. A field that you do not
  set is left out.
- Setting a body field to null sends null. In a query, null leaves the value out.
- A method gives a `Result` with `Status`, `Headers`, `Data` and `Json`. `Data` has a property for each field that this
  version knows, which gives null when the field is null or missing. `Json` is the whole answer, with fields that the API
  adds later.
- A field with a list of known values is a `string` with constants, such as `Recording.StatusCompleted`. The API can add
  values, so handle an unknown one.
- A count that the API can send as text, such as `FileSizeBytes`, is an `ExactNumber`, which keeps every digit.
- A field that has another type than described throws an `InvalidOperationException` when you read it. The other fields and
  `Json` stay usable.
- The text of a result or an object shows no values, because they can be customer data or secrets.
- Path and query values are checked against the pinned description before anything is sent. Body fields are checked by
  the API.

## Pages

Eight lists follow a cursor and have a method that gives every page:

```csharp
await foreach (Result<EndUserListResponse> page in client.EndUsers.ListPagesAsync(new EndUsersListQuery { Limit = 100 }))
{
    foreach (EndUser user in page.Data.Data ?? [])
    {
        Console.WriteLine(user.Id);
    }
}
```

It stops with a `Pagination` exception after 100 pages or 10000 items unless `RequestOptions` says otherwise, and when a
cursor is missing or repeats. One time limit covers all pages and your own work between them.

## Errors, time limits and retries

Every failed call throws a `BotaApiException`, also a cancelled one:

```csharp
try
{
    await client.Recordings.GetAsync("rec_unknown");
}
catch (BotaApiException e) when (e.Status == 404)
{
    Console.WriteLine("no such recording: " + e.Code);
}
```

- `Kind` tells what went wrong. `Status`, `Code`, `Param`, `ApiMessage`, `RequestId` and `Body` come from the API. The
  message of the exception never holds the API key, the address or the message of the API.
- A call takes at most 30 seconds, with every attempt and wait. Change it with `Timeout` in `BotaApiClientOptions` or, for
  one call, in `RequestOptions`, up to 120 seconds. A cancellation token stops the call and gives the kind `Aborted`.
- Only the eleven reads marked "yes" in the table are sent again, at most twice, after a failure that may be temporary.
  Set it with `MaxRetries`. Every other method makes one attempt. .NET's own HTTP client can still repeat a request on a
  connection that the server had closed before it answered.
- When a write fails, `Outcome` is `NotSubmitted` or `Unknown`. After `Unknown`, look at the current state before you send
  it again: the write may have taken effect.

## Webhook signatures

`WebhookSignature.Verify` tells whether a webhook request was sent by Bota in the last five minutes. Give it the body
exactly as received, and a function that gives every value of a header. In ASP.NET Core that is
`name => request.Headers[name]`:

```csharp
if (!WebhookSignature.Verify(body, header, secret))
{
    return 401;
}
// Store the event, then answer. The same event can arrive more than once.
```

## Keys and connections

Keep the API key on a server that you control. The client reads no key from the environment or from files by itself. It
sends the key only to the configured address, which must use https, and never follows a redirect. It uses no proxy from
the system settings; give your own `HttpHandler` in the options for one. `CredentialProvider` asks for the key before
every attempt.

## Maintain

The files that end in `.Generated.cs` and `operations.json` are generated. Change the generator and run, from the root
of the repository:

```sh
node packages/dotnet/generate.mjs
cd packages/dotnet && dotnet run --project tests
```

The build stops on a warning, and no package can be added. The tests run every shared case in `contract/` that C# can
write, and call every method with the example bodies and answers in `contract/samples.json`, which hold every described
field.

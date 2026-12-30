# Bota API SDK for TypeScript

**Beta.** Names and behavior can change between versions, so install an exact version.
Public versions are on the [releases page](https://github.com/bota-dev/api-sdk/releases).

```sh
npm install --save-exact @bota.dev/api-sdk@0.1.0-beta.3
```

Licensed under MIT. Node.js 22.23.2 and 24.19.0 are the qualified TypeScript runtimes. Browser
and React Native are outside this cohort; the separate async Python package has
its own declared runtime and qualification matrix.

```ts
import { BotaApiClient } from '@bota.dev/api-sdk';

const client = new BotaApiClient({
  credentials: async () => getServerSideApiKey(),
});
const identity = await client.getAuthIdentity();
const devices = await client.getDevices({ query: { limit: 20 } });
if (identity.status === 200 && devices.status === 200) {
  console.log(identity.data.project_id, devices.data.data);
}
```

## Grouped methods

The client has one method for each of 121 customer operations of the API,
grouped by resource. They are generated from the customer API description
pinned in this repository.

```ts
const users = await client.endUsers.list({ query: { limit: 20 } });
const created = await client.endUsers.create({ body: { external_id: 'customer-42' } });
await client.devices.commands.create({ path: { id: 'dev_123' }, body: { type: 'start_recording' } });
const highlights = await client.recordings.highlights.list({ path: { id: 'rec_123' } });
await client.endUsers.delete({ path: { id: created.data.id } });
```

Every method takes `{ path, query, body }` with only the parts its operation
declares, and returns `{ status, data, headers }`. `status` is one of the
success statuses the operation declares; `data` is `undefined` for an answer
without a body, such as 204. `ApiInput<'operationId'>` and
`ApiResult<'operationId'>` name the types, and `apiComponents` holds the
schemas.

- Only the eleven reads listed below are retried. Every other grouped method,
  read or write, is sent once and refuses `maxRetries` other than zero.
- A write follows the write rules below: no `Idempotency-Key` is added, a JSON
  object body is checked the same way, and a failure throws `BotaMutationError`
  with `requestOutcome` `not_submitted` or `unknown`.
- Path and query values are checked against the pinned description before
  anything is sent. Body fields are checked by the API, not by the client.
- A list that the description marks with a cursor also has a paging method,
  such as `client.endUsers.listPages()`. It yields each page and follows the
  cursor until the last one:

  ```ts
  for await (const page of client.endUsers.listPages({ query: { limit: 100 } })) {
    for (const user of page.data) console.log(user.id);
  }
  ```

  Eight lists have one: end users, their terms events, devices, recordings,
  transcriptions, summaries, Ask sessions and Ask messages. Paging stops with a `pagination` error after 100 pages or 10000
  items unless you set `maxPages` or `maxItems`, and when a cursor is missing
  or repeats. Each page follows the retry rule of its list. Marker lists
  continue by sequence number and have no paging method yet.
- 11 customer operations have no method yet: the four Ask operations that
  stream an answer, the three that send or return a file (relay upload,
  encrypted chunk upload, highlight image), the three encrypted-upload
  operations that need a request header, and the retired device claim.
- Ten methods, for finding a device and for recording marks, streaming status
  and streaming progress, need device software that supports the feature.
  Their descriptions and the table below say so.
- The [table of customer operations](https://github.com/bota-dev/api-sdk/blob/main/contract/OPERATIONS.md)
  lists every operation with its method name in each client, or the reason
  it has none.
- The thirteen method names of the first beta, described below, still work and
  are marked deprecated. `client.getEndUsers()` is now
  `client.endUsers.list()`, `client.postEndUsers()` is
  `client.endUsers.create()`, and so on for each name.

## Webhook signatures

`verifyWebhookSignature` tells whether a webhook request was sent by Bota. Give it the body
exactly as received, before JSON parsing. For example, with Express:

```ts
import { verifyWebhookSignature } from '@bota.dev/api-sdk';

app.post('/webhooks/bota', express.raw({ type: 'application/json' }), (req, res) => {
  if (!verifyWebhookSignature({ body: req.body, headers: req.headers, secret: webhookSecret })) {
    return res.sendStatus(401);
  }
  const event = JSON.parse(req.body.toString('utf8'));
  // Store the event, then answer. The same event can arrive more than once.
  res.sendStatus(200);
});
```

It refuses a request whose timestamp is more than five minutes away from your server's clock.
While you change the signing secret, it accepts a signature made with either secret. `headers`
can also be a Fetch `Headers` object. It throws a `TypeError` when the body is already parsed or
the secret is missing. See the [webhook guide](https://docs.bota.dev/webhooks/overview).

## First-beta methods and shared rules

Supply credentials explicitly, either as a string or a provider called for each
attempt. The client does not read environment variables, CLI profiles or browser
sessions. Keep project credentials on the server. The default API is
`https://api.bota.dev/v1`; custom HTTPS deployment URLs must end in `/v1`.
Unencrypted loopback HTTP requires the explicit `allowLoopbackHttp` development
option. Redirects are refused.

The generated `BotaApiClient` exposes eleven GET methods: `getAuthIdentity`,
`getEndUsers`, `getEndUsersById`, `getDevices`, `getDevicesById`, `getRecordings`,
`getRecordingsById`, `getTranscriptions`, `getTranscriptionsById`, `getSummaries`,
and `getSummariesById`. Detail methods take `{ path: { id } }`. List methods accept
the filters declared by the pinned contract. The compatibility factory
`createReadPrototype` offers the same reads
through `read(operationId, input, options)`.

The separate ordinary end-user write cohort adds `postEndUsers({ body })` and
`patchEndUsersById({ path: { id }, body })`, returning exact 201 and 200 results.
`client.mutate(operationId, input, options)` and the compatibility factory's
`mutate` use the same transport. A JSON object body is required, including `{}`.
PATCH replaces metadata rather than merging, leaves omitted fields unchanged
and cannot change `external_id`. Unknown JSON properties are transmitted; the
backend strips unknown root fields and owns business validation.

Writes make one attempt regardless of the global read retry setting. They
refuse per-call `maxRetries` other than zero, add no `Idempotency-Key`, and do
no automatic follow-up reads. `BotaMutationError.requestOutcome` is
`not_submitted` before transport invocation and conservatively `unknown`
after invocation, including HTTP errors or lost/cancelled responses. It is not
a backend transaction status. Persist a nonempty external ID before creation,
and save the Bota ID when returned. Reconcile explicitly with `getEndUsers`
filtered by that external ID or `getEndUsersById` before deciding on another
write. A missing row does not prove an in-flight create stopped, and a duplicate
409 does not recover the earlier result. PATCH resubmission can overwrite a
concurrent update. The SDK never silently replaces a saved resource ID.

Write bodies use a bounded interoperable JSON subset: plain objects, dense
arrays, null, booleans, well-formed Unicode and finite numbers. Integral values
must fit JavaScript's safe integer range; encode larger identifiers as strings.
Depth is at most 64, value nodes 100,000, and encoded UTF-8 one MiB. Accessors,
proxies, custom classes, undefined, cycles and callable serialization hooks are
refused before credentials. Ordinary string-valued `toJSON` fields are data.
The body is snapshotted once under the total deadline. Streaming, processing,
deletion, credential issuance and device workflows remain outside this cohort.

Responses expose `data`, HTTP `status` and raw string `headers`. Wire strings,
nullable fields and unknown JSON fields are preserved: numeric PostgreSQL fields
may be numbers or strings, including the confidence string `NaN`. TypeScript
types cannot enforce JSON Schema regular expressions. The runtime checks the
bounded request inputs and JSON syntax; it does not validate complete response
schemas.

Each request has one total deadline, including credential retrieval, retries and
body reading (30 seconds by default, at most 120 seconds). Pass `signal` to cancel
or `maxRetries: 0` to request a single attempt. Eligible reads retry at most twice
for transport failures, interrupted successful bodies, 502/503/504, and nonbilling
429 with a valid bounded `Retry-After`. Other status codes and billing 429 are
terminal. Cancellation does not imply that a server operation was rolled back.

`BotaApiError` provides fixed diagnostics with status, code, parameter,
request ID and headers when available. Its earlier name, `ReadPrototypeError`,
is the same class and is deprecated. Parsed API error bodies are accessible
through the nonenumerable `body` property, with attempted credentials redacted.
Avoid logging provider or customer data from responses.

```ts
for await (const page of client.pages('getDevices', { query: { limit: 20 } }, {
  maxPages: 5, maxItems: 100, timeoutMs: 30_000,
})) {
  for (const device of page.data) console.log(device.id);
}
```

The five list operations support explicit bounded page iteration. Iteration has
one deadline across requests and consumer pauses, preserves filters, performs no
prefetch, and refuses missing or repeated cursors. Default limits are 100 pages
and 10,000 items.

Development uses the repository root lock and npm 11.17.0 with dependency scripts
disabled. Root `npm run check`, `npm test`, `npm run build`, `npm run lint` and
`npm run license-check` qualify source. The package's `ci.mjs` requires explicit
`--npm-cli`, `--node22` and `--node24` absolute tool paths; it also qualifies one
identical tarball in fresh offline consumers with strict types and emitted ESM
JavaScript, without native TypeScript imports or generator dependencies.

The read contract is pinned to public docs source `0eaaa8a516deb9c56054ecaf78ddf95803d016b7`.
The separately generated two-write input records its own public source in
`mutation-cohort.json`. The original read input, schemas and 94-case corpus
stay byte-identical; 36 additional language-neutral mutation fixtures qualify
the new cohort with native transport/cancellation/bounds checks.
Generation uses openapi-typescript 7.13.0 and TypeScript 5.9.3. A maintained,
provenance-bound header-reference adapter corrects that generator's handling of
optional referenced response headers. The source projection remains unchanged.
Separate schema, named-client, runtime, migration, conformance and build proofs
bind their inputs. Historical private policy identifiers in the neutral fixture
corpus retain their original identity; synthetic checks establish neither live
backend acceptance nor Python parity.

The package exports only its root ESM entry and declarations. It has no runtime
dependencies or lifecycle hooks. A release uploads the exact tarball that passed the
hosted packed-consumer checks, after a person approves it.

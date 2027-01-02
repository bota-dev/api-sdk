# Bota API SDK architecture

## Responsibilities

The backend defines API behavior. The versioned public OpenAPI contract is the
generation input; each SDK candidate records its exact source digest and
generates endpoint methods and request/response types from that input.
Generated files are not a second independently maintained API specification.

`contract/` pins that input once for every language: the customer part of the
public description, with its digest and its source commit. Preview and
device-only operations are not copied into this repository. The two inputs of
the first beta remain as the record of its thirteen operations and their shared
cases; wider methods are generated from the one pinned customer description.

The maintained runtime handles credential injection, URL and query
serialization, HTTP errors, response bounds, cancellation, total deadlines,
pagination and the explicitly admitted read-retry policy. Business
authorization remains on the backend. SDK types describe the contract and do
not by themselves validate arbitrary server response bodies.

## Package boundaries

| Package | Registry identity | Scope |
| --- | --- | --- |
| `packages/typescript/` | npm `@bota.dev/api-sdk` | Node-only grouped methods for 121 customer operations, plus the first beta's eleven reads and two end-user writes under their old names |
| `packages/python/` | PyPI `bota-api-sdk` | Async grouped methods for the same 121 customer operations, plus the first beta's eleven reads and two writes under their old names; independent qualification |
| `packages/go/` | none; not released | Grouped methods for the same 121 customer operations, with only the standard library |
| `packages/java/` | none; not released | Grouped methods for the same 121 customer operations; Jackson is the only dependency |
| `packages/dotnet/` | none; not released | Grouped methods for the same 121 customer operations, without any package |

The root npm workspace is private. It owns the dependency lock, governance and
qualification entry points. The TypeScript package owns generation, maintained
runtime code, consumer declarations, package inventory and provenance checks.
Its build uses the pinned TypeScript compiler; React and bundlers are not
dependencies of this architecture.

Python maintains asyncio HTTP policy and uses a bounded standard-library
generator for methods/TypedDict models over the same pinned public projection.
A second generator, `tools/generate_api.py`, renders the grouped methods and
their models from `contract/operations.json` and the pinned customer description.
Raw response JSON is not coerced or stripped by these annotations. The same
94 language-neutral cases are supplemented by native transport, timing,
cancellation, generated surface and distribution checks. Python task
cancellation propagates `CancelledError`; explicit cancellation events use the
SDK error contract. Its native transport requests identity encoding and refuses
unexpected compression; TypeScript's fetch decoding remains a separate policy.

The Python source/build graph uses exact public wheel hashes and installed
license/declaration checks. A canonical wheel/sdist producer and downstream
fresh offline consumers bind package bytes across the declared runtime matrix.
Source, generated proofs and an executable workflow are not their successful
execution or registry delivery; each keeps a source-bound receipt.

Go, Java and C# declare their types, so their generators (`generate.mjs` in `packages/go`, `packages/java` and
`packages/dotnet`) need more than the operation table.
`contract/types.mjs` reads the pinned description into simple types for every such language: one of several
objects becomes one type with the fields of all, a count that can be text stays exact, and a name that two
types would share stops generation. `contract/samples.json` holds bodies and answers with every described field;
their tests pass all of them through every generated method, so a field that a type loses fails a check. The
whole answer stays available next to the typed one. Their maintained files follow the same rules as the other
runtimes for the address, the key, limits, retries, errors, paging and webhook signatures. Cancellation uses
`context` in Go, the interruption of the calling thread in Java and a cancellation token in C#. A Java or C# object
is a view of the JSON that was sent or received, so a later field of the API stays in it.

## Authority and recovery

Credentials are explicit caller input. A credential provider can supply fresh
credentials within the request budget; the SDK has no browser login, CLI-store
access or authority to issue credentials. Origin binding and redirect refusal
keep credentials on the configured API destination.

`contract/operations.json` is the one table of what the clients generate from
the pinned customer description: 121 operations with their method, path,
parameters, body and success answers, and 11 left out with a reason (a
streamed answer, a body that is not JSON, a request header, or no success
answer). The TypeScript, Python, Go, Java and .NET generators render grouped methods from that
table, and each runtime sends them through one general call over the same HTTP
attempt as its first-beta methods.
A new operation gets a method only when the table can describe it; it never
gets retries by being a GET.

`contract/cases.json` holds the shared cases for the grouped methods, derived
from the same table: for every operation the exact request that is sent, the
inputs and options that are refused before anything is sent, the answers that
are accepted and the errors, and for every cursor list each page request and
each stop. The TypeScript and Python test suites run every case, and the Go,
Java and .NET suites every case that those languages can write, so a
difference between the clients in the path, query, body, retry count or
error fails a check. Native tests cover what a shared file cannot say:
cancellation, credentials, types and packaging.
Those suites run the cases on an injected transport. The Python native tests also
send every accepted case through the default `aiohttp` transport to a local
server, because only that shows which methods and headers it lets through.
`contract/OPERATIONS.md` is the table for people.

Checking a webhook signature is maintained code in each package (`webhook.ts`,
`webhook.py`, `webhook.go`, `WebhookSignature.java`, `WebhookSignature.cs`), because the API description
does not describe it. It makes no request. Every test suite runs every case in `contract/webhook-cases.json`, whose
signatures were made with the backend's signing function.

A list gets a paging method only when its `x-bota-pagination` mark in the
pinned description has the style `cursor`. Each runtime reads the cursor
parameter and the item, has-more and next-cursor fields from that mark, sends
each page under the retry rule of the list, and stops with a `pagination`
error at a page or item bound or at a missing or repeated cursor. Lists with
the styles `after`, `limit` and `none` have no paging method.

Only the eleven reviewed GET operations are eligible for automatic retry.
Every other generated operation, read or write, makes one attempt, and a
generated write reports the same `not_submitted` or `unknown` outcome as the
end-user writes below. Retries share a bounded total deadline with cancellation and server wait
handling. Each attempt repeats current backend admission and may consume rate
capacity and request accounting. Retried reads and pages can observe changed
state; they do not provide a snapshot or a deduplication guarantee.

The separate ordinary end-user write cohort admits only POST creation (201)
and PATCH update (200). Both languages use their maintained HTTP attempt and
response parser, serialize an explicit JSON object before credential retrieval,
and make one attempt. Writes do not inherit read retries, send an automatic
idempotency header or perform hidden reconciliation. A mutation error reports
`not_submitted` before transport invocation and conservatively `unknown`
afterward, including HTTP errors, cancellation and lost responses. This is
client-observed submission uncertainty, not backend transaction status.
Python external task cancellation remains an `asyncio.CancelledError` subclass
with the same outcome metadata; explicit cancellation events use the SDK error.

Persist a nonempty external ID before creation and the returned Bota ID when
known. Callers can explicitly look up current state before deciding what to do
next; a missing row does not prove a timed-out create cannot still finish.
PATCH metadata replaces the stored object, and a repeated PATCH can overwrite
a concurrent update. End-user deletion, token issuance, processing, Ask/SSE
recovery, recording transfer and device control retain separate policies.

The original eleven-read projection and 94 fixtures retain their byte identity.
New write schemas have a separate pinned public source and projection rather
than rewriting that historical input. Generated provenance binds both. The
immutable private-import lineage records the original migration; an explicit
post-migration evolution record identifies the four changed runtime/client
files; it was renewed when the general call for the generated customer
operations was added. Read fixtures remain regression evidence, not proof of unchanged
runtime source after adding writes.

## Qualification and delivery

CI uses exact Node 22.23.2 and 24.19.0 with npm 11.17.0, a frozen public dependency
lock, dependency scripts disabled, and no Bota or provider credentials.
Generation, provenance, maintained JavaScript lint, types, license policy, source tests and isolated
packed-consumer checks must all pass for the candidate under review.

Checks bind the candidate's source, generated outputs, declarations and packed
bytes. Qualification artifacts are evidence for that candidate, not deployed
backend compatibility or physical-device acceptance. Broader Python or API
cohorts require separate gates.

Publication uses those same bytes and never rebuilds:

```text
release PR (release.json) → release.yml: qualify, dry run, candidate + record
  → approval of the record's digest → publish.yml: claim, tag
  → one job for each of npm, PyPI, Maven Central, NuGet and Go → read-back → release record
```

`release.yml` and the pull-request dry run have no registry identity. In `publish.yml`
only the upload jobs, and the first job that checks their access, run in the `release`
environment. npm, PyPI and NuGet give each run a short-lived identity; Maven Central needs
stored secrets; Go needs only its tag. Each upload job rereads the registries and confirms
the approval just before it uploads. `scripts/release/`
owns the version, candidate, registry and approval rules.

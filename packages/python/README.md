# Bota API SDK for Python

**Beta.** Names and behavior can change between versions, so install an exact version.
Public versions are on the [releases page](https://github.com/bota-dev/api-sdk/releases).

```sh
python -m pip install bota-api-sdk==0.1.0b3
```

This MIT-licensed package implements an async-only `BotaApiClient` for CPython
3.12–3.15. Package checks do not establish live backend compatibility. A
synchronous client is outside this first cohort.

## Grouped methods

The client has one async method for each of 121 customer operations of the API,
grouped by resource. They are generated from the customer API description
pinned in this repository.

```python
users = await client.end_users.list({"query": {"limit": 20}})
created = await client.end_users.create({"body": {"external_id": "customer-42"}})
await client.devices.commands.create({"path": {"id": "dev_123"}, "body": {"type": "start_recording"}})
highlights = await client.recordings.highlights.list({"path": {"id": "rec_123"}})
if created.data is not None:
    await client.end_users.delete({"path": {"id": created.data["id"]}})
```

Every method takes a plain `dict` with `path`, `query` and `body`, using only
the parts its operation declares, and returns a result with `status`, `data`
and `headers`. `status` is one of the success statuses the operation declares;
`data` is `None` for an answer without a body, such as 204. The `TypedDict`
models are in `bota_api_sdk.api_models`, named after the operation, such as
`GetEndUsersInput` and `GetEndUsersResponse`.

- Only the eleven first-beta reads are retried. Every other grouped method,
  read or write, is sent once and refuses `max_retries` other than zero.
- A write follows the write rules below: no `Idempotency-Key` header is added,
  a JSON object body is checked the same way, and a failure raises
  `BotaMutationError` with `request_outcome` `not_submitted` or `unknown`.
- Path and query values are checked against the pinned description before
  anything is sent. Body fields are checked by the API, not by the client.
- A list that the description marks with a cursor also has a paging method,
  such as `client.end_users.list_pages()`. It yields each page and follows
  the cursor until the last one:

  ```python
  async for page in client.end_users.list_pages({"query": {"limit": 100}}):
      for user in page["data"]:
          print(user["id"])
  ```

  Eight lists have one: end users, their terms events, devices, recordings,
  transcriptions, summaries, Ask sessions and Ask messages. Paging stops with a `pagination` error after 100 pages or 10000
  items unless you set `max_pages` or `max_items`, and when a cursor is
  missing or repeats. Each page follows the retry rule of its list. Marker
  lists continue by sequence number and have no paging method yet.
- 11 customer operations have no method yet: the four Ask operations that
  stream an answer, the three that send or return a file (relay upload,
  encrypted chunk upload, highlight image), the three encrypted-upload
  operations that need a request header, and the retired device claim.
- Ten methods, for finding a device and for recording marks, streaming status
  and streaming progress, need device software that supports the feature.
  Their docstrings and the table below say so.
- The [table of customer operations](https://github.com/bota-dev/api-sdk/blob/main/contract/OPERATIONS.md)
  lists every operation with its method name in each client, or the reason
  it has none.
- The thirteen method names of the first beta, described below, still work and
  are deprecated. `client.get_end_users()` is now `client.end_users.list()`,
  `client.post_end_users()` is `client.end_users.create()`, and so on for each
  name.

## Webhook signatures

`verify_webhook_signature` tells whether a webhook request was sent by Bota. Give it the body
exactly as received, before JSON parsing. For example, with Flask:

```python
from bota_api_sdk import verify_webhook_signature

@app.post("/webhooks/bota")
def handle_webhook():
    if not verify_webhook_signature(
        body=request.get_data(), headers=request.headers, secret=webhook_secret
    ):
        abort(401)
    event = request.get_json()
    # Store the event, then answer. The same event can arrive more than once.
    return "", 200
```

It refuses a request whose timestamp is more than five minutes away from your server's clock.
While you change the signing secret, it accepts a signature made with either secret. `headers`
can be a dict or the headers object of a web framework. It raises `TypeError` when the body is
already parsed or the secret is missing. It is a normal function, not async. See the
[webhook guide](https://docs.bota.dev/webhooks/overview).

## First-beta methods and shared rules

The first-beta surface covers credential identity and list/get for end users,
devices, recordings, transcriptions and summaries. Models come from the pinned
public OpenAPI projection; they describe supported fields without validating,
normalizing or removing arbitrary JSON returned by a server. Integer/decimal
wire strings, quoted `"NaN"`, null and additional fields retain their wire shape.

An independently pinned ordinary-write cohort adds `post_end_users({"body": {}})`
and `patch_end_users_by_id({"path": {"id": "..."}, "body": {}})`. These require an
explicit JSON object body, including for an empty update. Unknown JSON fields are
transmitted; backend validation controls field acceptance and permissions. PATCH
replaces supplied metadata according to the backend contract. Response models
live in `mutation_models`; original read models remain pinned independently.

```python
import asyncio
import os

from bota_api_sdk import BotaApiClient


async def main() -> None:
    async with BotaApiClient({"credentials": os.environ["BOTA_API_KEY"]}) as client:
        identity = await client.get_auth_identity()
        if identity.data is not None:
            print(identity.data["project_id"])


asyncio.run(main())
```

Pass credentials explicitly or supply the runtime's credential provider. The
SDK does not read CLI profiles, obtain a Platform login, issue tokens or grant
backend permissions. Keep project secrets on trusted servers. Caller-injected
transports are trusted code and remain caller-owned; close the client to join
its owned transport and active operations. Omitting a parameter uses `UNSET`;
`None` remains distinct and is accepted only where the contract permits null.

The maintained runtime owns origin binding, strict JSON parsing, bounded
response reads, total deadlines, cancellation, eligible read retries and
pagination. Retries apply only to the eleven reviewed GET operations. They do
not establish a snapshot, mutation replay contract or remote cancellation.
Ask streaming, file uploads and downloads, and the operations that need a request
header are outside this package. `is_test_mode` in identity does not certify test/live
data or billing isolation.

Ordinary writes make exactly one transport attempt. The global read retry setting
does not apply; mutation request `max_retries` accepts only `0`. The SDK adds no
idempotency header and performs no follow-up read or automatic reconciliation.
`BotaMutationError` extends `BotaApiError` with `request_outcome`: `not_submitted`
means transport invocation never began; `unknown` means it began, including HTTP
errors, response loss, malformed replies, explicit cancellation or deadline expiry.
This does not assert that the backend committed a change. External task
cancellation propagates `BotaMutationCancelledError`, an `asyncio.CancelledError`
subclass with fixed `kind="aborted"` and the same `request_outcome` metadata;
ordinary `except Exception` does not intercept it. Explicit `cancel_event` uses
`BotaMutationError`. Read task cancellation remains unchanged. Reconcile using an explicitly selected read and correlation
data; never repeat creation merely because a response was lost.

Mutation JSON is serialized once before credential resolution under the request
deadline. Objects/lists, strings containing valid Unicode, finite numbers,
booleans and null are supported. Integral numbers must fit JavaScript's safe
integer range; cycles, non-JSON Python objects, depth over 64, more than 100,000
value nodes or serialized UTF-8 over 1 MiB refuse before credential access.

Default native HTTP uses pinned `aiohttp` without optional extras. Environment
proxy/netrc credentials, ambient cookies and redirects are not implicit
authority. The native adapter's qualified behavior and supported interpreter
receipts must be checked alongside source tests before promoting a candidate.
Native requests send `Accept-Encoding: identity` and refuse unsolicited
compressed responses. This response-coding cohort is narrower than TypeScript's
fetch decoding; full native transport parity remains partial.

## Build and inspect a candidate

Root tooling owns the reviewed hash lock, wheel downloads, dependency licenses,
interpreter matrix and CI. Do not replace a failed frozen install with an
unlocked install. With a reviewed environment already prepared:

```sh
python -I tools/generate.py --check
python -I tools/generate_mutations.py --check
python -I tools/generate_api.py --check
python -I tools/build_package.py --output-dir /absolute/new/output
python -I tools/verify_package.py --python /absolute/python --wheelhouse /absolute/wheelhouse --lock /absolute/hash-lock --typechecker /absolute/ty --output-dir /absolute/new/qualification
```

The build proof currently admits normal GIL-enabled, non-debug CPython on
Linux/Windows x64. CPython 3.12.14 on Windows is a local development instrument;
it does not qualify the separate hosted interpreter matrix. Other platforms,
free-threaded builds and debug interpreters require their own acceptance.

The builder uses `flit_core.buildapi` directly from an allowlisted temporary
stage. It records source identity and input/tool hashes, never rewrites tracked
source to make a build pass, and refuses incomplete generation. The verifier
checks deterministic wheel/sdist bytes and archive inventories, then installs
both into fresh outside-checkout virtual environments using offline hashed
dependencies. Qualification receipts distinguish dirty development source from
a clean commit. Wheel consumers have only runtime dependencies; sdist consumers
also have pinned build/type tools for their offline source build. These tools
never publish; the repository's reviewed release job uploads the same files.

To test a canonical candidate on another supported interpreter, add
`--candidate-dir /absolute/candidate --candidate-receipt /absolute/candidate/qualification-receipt.json`.
This mode performs zero builds. The input directory must contain exactly the
wheel, sdist, producer qualification receipt and `ci-receipt.json`. Package
checks validate producer evidence, current source/input/payload identities and
the exact archive hashes; root CI additionally validates the incoming CI receipt
chain. The same archives are then installed in fresh outside-checkout consumers.
The verifier writes the two archive files and `qualification-receipt.json` at
its output root. Cross-runtime acceptance requires the actual matrix receipts.

# Changelog

Changes that customers of the Bota API SDK can see. One entry covers every package, which always share one
version: `@bota.dev/api-sdk` on npm, `bota-api-sdk` on PyPI (written `X.Y.ZbN` there), and since the fifth beta
`dev.bota:bota-api-sdk` on Maven Central, `Bota.Api` on NuGet and the Go module
`github.com/bota-dev/api-sdk/packages/go`. A version is public only when it is on the repository's releases page.

## Unreleased

## 0.1.0-beta.4 (2027-01-02)

- First beta for Java 17 or later: `dev.bota:bota-api-sdk` on Maven Central.
- First beta for Go 1.26 or later: `go get github.com/bota-dev/api-sdk/packages/go` with the exact version.
- First beta for .NET 10 or later: `Bota.Api` on NuGet.
- All three have one method for each of 121 customer operations, paging, safe retries of reads, and a check for webhook
  signatures. They cannot stream answers or upload and download audio yet.
- The types for transcription providers now include `amazon_transcribe` and `openrouter_qwen3_asr_17b`, for example in
  `transcriptions.create`.

## 0.1.0-beta.3 (2026-12-30)

- `verifyWebhookSignature` in TypeScript and `verify_webhook_signature` in Python tell whether a webhook request was
  sent by Bota. They also accept both secrets while you change the signing secret.
- The types of a summary now include `model`, the model that wrote it, and `template_version`, the name and a
  fingerprint (`sha256`) of the template as it was when the summary was requested. Both can be null, for example for
  older summaries.
- The types of `devices.commands.create` no longer list the settings `max_duration_sec` and `upload_immediately`,
  because the API refuses them.
- New methods `usage.get` and `usage.listHistory` in TypeScript, and `usage.get` and `usage.list_history` in Python,
  read what the project used: transcription minutes, summaries, API requests and uploaded bytes, for the current month
  or per day or month. The API key needs the scope `usage:read`.
- `summaries.list` accepts an optional `recording_id` query value and then returns only the summaries of that recording.
  The deprecated names `getSummaries` and `get_summaries` do not take it.
- New method `recordings.getStreamingProgress` in TypeScript and `recordings.get_streaming_progress` in Python tells how
  far the upload of a recording is while the device streams it. It needs device software that supports this.
- The types of the transcription `provider` list two more values, `openrouter_qwen3_asr_06b` and `azure_mai_transcribe`.
  Which providers you can use depends on your project.
- The clients now have methods for 121 of the 132 customer operations.

## 0.1.0-beta.2 (2026-12-30)

- `firmwareReleases.get` and `firmwareReleases.getDownloadUrl` in TypeScript, and `firmware_releases.get` and
  `firmware_releases.get_download_url` in Python, accept an optional `device_id` query value. Pass the same device
  as when you looked for the release, and the API checks again that the release fits that device.
- `recordings.getDownloadUrl` in TypeScript and `recordings.get_download_url` in Python accept an optional
  `max_wait_seconds` query value (0 to 25). If the converted file is not ready in that time, the API answers `425`
  with the code `download_not_ready` and a `Retry-After` header. Without the value, the call still waits until the
  file is ready.
- The answers of `devices.list` and `devices.get` now include `color`, the color of the enclosure. It is null when it
  is not recorded.
- The TypeScript error class is now called `BotaApiError`, the name it already has in Python. The old name,
  `ReadPrototypeError`, still works and is deprecated: `instanceof` and imports need no change. Code that compares
  `error.name` with the text `ReadPrototypeError` must use `BotaApiError`.
- In both packages, the error for wrong input now says "Invalid API client input."
- Types and descriptions follow the current API description, such as the added `400`, `404` and `503` answers.

## 0.1.0-beta.1 (2026-12-28)

- Methods for 118 of the 129 customer operations of the API, grouped by resource. In TypeScript:
  `client.endUsers.list()`, `client.devices.commands.create()` and `client.recordings.highlights.list()`. In
  Python: `client.end_users.list()`, `client.devices.commands.create()` and `client.recordings.highlights.list()`.
  Operations that stream an answer, send or return a file, or need a request header are not included yet.
- The thirteen method names of the first beta, such as `getEndUsers` and `postEndUsers` in TypeScript and
  `get_end_users` and `post_end_users` in Python, still work and are deprecated. Each one has a grouped method
  that replaces it.
- Nine of the grouped methods need device software that supports their feature: three to find a device
  (`createFindBinding`, `acknowledgeFindBinding` and `createFindGrant` under `client.devices`), and six for marks
  and streaming status of a recording. Their descriptions and the table of customer operations say so.
- Python: models for the grouped methods are in `bota_api_sdk.api_models`.
- Automatic paging for the eight lists that the API description marks with a cursor: `client.endUsers.listPages()`
  in TypeScript and `client.end_users.list_pages()` in Python yield each page until the last one.
- A [table of customer operations](https://github.com/bota-dev/api-sdk/blob/main/contract/OPERATIONS.md) lists every operation with its method name in each
  client, or the reason it has none.
- Python: the first-beta reads now write `*` and `~` in a query value the same way as TypeScript (`*` as it is,
  `~` as `%7E`). The API reads the same value as before.
- Only the eleven reads of the first beta are retried. Every other operation, including the new reads, is sent
  once. A write that was sent and then failed still reports an unknown result.
- Python: a write that the default transport refuses before sending, such as one from another event loop, now
  reports `not_submitted` instead of `unknown`. A write without a body no longer sends a `Content-Type` header.

## 0.1.0-beta.0 (2026-12-26)

First beta. Names and behavior can still change between beta versions, so install an exact version.

- A TypeScript package for Node.js 22 and 24, and a Python package for CPython 3.12 to 3.15.
- Eleven read methods: the current API identity, and the list and single reads for end users, devices,
  recordings, transcriptions and summaries.
- Two write methods: create an end user and update an end user. A write is sent once and is never repeated
  automatically. If the answer is lost, the error says that the result is unknown.
- Reads are retried within a fixed time limit, and only for errors where a retry is safe.

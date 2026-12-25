# Changelog

Changes that customers of the Bota API SDK can see. One entry covers both packages, which always share one
version: `@bota.dev/api-sdk` on npm (`X.Y.Z-beta.N`) and `bota-api-sdk` on PyPI (`X.Y.ZbN`). A version is public
only when it is on the repository's releases page.

## Unreleased

## 0.1.0-beta.0 (2026-12-26)

First beta. Names and behavior can still change between beta versions, so install an exact version.

- A TypeScript package for Node.js 22 and 24, and a Python package for CPython 3.12 to 3.15.
- Eleven read methods: the current API identity, and the list and single reads for end users, devices,
  recordings, transcriptions and summaries.
- Two write methods: create an end user and update an end user. A write is sent once and is never repeated
  automatically. If the answer is lost, the error says that the result is unknown.
- Reads are retried within a fixed time limit, and only for errors where a retry is safe.

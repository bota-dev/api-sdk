# Bota API SDK

Clients for the [Bota backend API](https://docs.bota.dev), maintained in
[`bota-dev/api-sdk`](https://github.com/bota-dev/api-sdk).
These clients belong in customer servers and developer tools. Libraries that
communicate with physical Bota devices are the separate Bota App SDK family.

The TypeScript package identity is `@bota.dev/api-sdk`. Its initial scope is
the eleven reviewed GET operations for credential identity and reading end
users, devices, recordings, transcriptions, and summaries, plus the separately
certified ordinary end-user creation/update cohort. It now also generates
grouped methods, such as `client.endUsers.list()`, for 121 of the 132 customer
operations in the pinned description. It is Node-only.
Repository qualification does not establish a deployed-service acceptance result.

The Python candidate, `bota-api-sdk`, implements the same eleven reads and two writes
through an async-only client, and the same 121 grouped methods, such as
`client.end_users.list()`. It has its own maintained asyncio/aiohttp runtime,
generated models, shared contract cases and wheel/sdist qualification.

The Go client in `packages/go`, the Java client in `packages/java` and the .NET client in
`packages/dotnet` have the same 121 grouped methods, such as `client.EndUsers.List()`,
`client.endUsers().list()` and `client.EndUsers.ListAsync()`.
**They are not released yet**: do not build on them.

In every client the eight lists that the description marks with a cursor also
have a paging method, such as `client.endUsers.listPages()`,
`client.end_users.list_pages()` and `client.EndUsers.ListPages()`, which follows the cursor to the last page.
The [table of customer operations](contract/OPERATIONS.md) lists every
operation with its method name in each client, or the reason it has none.

**Stage: beta.** Names and behavior can change between versions. The npm and PyPI packages share
one version and are released together. A version is public only when it is on the
[releases page](https://github.com/bota-dev/api-sdk/releases); install that exact
version. [CHANGELOG.md](CHANGELOG.md) lists what changed for customers.

## Repository

| Path | Responsibility |
| --- | --- |
| `contract/` | The one pinned API description for every client (the customer part of the public description, its digest and its refresh command), the operation table generated from it, the [table of customer operations](contract/OPERATIONS.md) for people, the test cases that every client runs, and the examples for typed clients |
| `packages/typescript/` | Generated contracts, maintained HTTP runtime, build and qualification |
| `packages/python/` | Async client, generated contracts, frozen wheel inputs and wheel/sdist qualification |
| `packages/go/` | Go client with only the standard library, its generator and its tests; not released |
| `packages/java/` | Java client with Jackson as its only dependency, its generator and its tests; not released |
| `packages/dotnet/` | .NET client without any package, its generator and its tests; not released |
| `scripts/check-licenses.mjs` | Installed dependency license gate |
| `release.json`, `CHANGELOG.md` | The one version of the released packages, and its customer changes |
| `scripts/release/` | Version command, candidate, registry comparison and approval |
| `.github/workflows/` | Source and isolated packed-consumer checks, release dry run, approved publication |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Contract ownership, runtime boundaries and required targets |
| [AGENTS.md](AGENTS.md) | Repository maintenance rules |

## Development

Use npm **11.17.0** with Node **22.23.2** or **24.19.0**. From the repository
root, install the reviewed workspace lock and run:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run license-check
npm run lint
npm run check
npm test
npm run build
```

A missing or inconsistent lock fails. The repository deliberately refuses the
new-repository skill template's `npm ci || npm install` fallback: qualification
must retain the reviewed dependency graph. Lock updates require an explicit
dependency change and renewed provenance and license checks.

Root workspace commands verify the parent npm executable is version 11.17.0
and invoke that exact CLI with the selected Node runtime, isolated configuration
and cache paths, and a scrubbed environment. They do not fall back to another
npm executable found on `PATH`.

Hosted qualification uses the TypeScript package's explicit-path runner:

```sh
node packages/typescript/ci.mjs \
  --npm-cli /absolute/path/to/npm-11.17.0/bin/npm-cli.js \
  --node22 /absolute/path/to/node-22.23.2 \
  --node24 /absolute/path/to/node-24.19.0
```

The runner owns frozen installation and both runtime lanes. Its packed consumers
use the same verified tarball outside the source checkout. Tests use synthetic
credentials and injected transports or loopback servers; they need no Bota,
cloud, provider, device or private-package credentials.

On a pull request to `main`, the `PR gate` workflow runs the TypeScript, Python, Go,
Java, .NET and License Gate workflows and the release rehearsal on every change and ends in the
`pr-gate` check, which passes only when all of them succeeded. Their checks carry the workflow name as a
prefix, for example `API SDK qualification / TypeScript source and packed
consumers (Node 22 + 24)`. Pushes to `main` run the client and license workflows directly.

Flat-config ESLint checks maintained JavaScript. Generated outputs and build
artifacts are excluded; strict TypeScript checks run through the package's
separate check command.

ESLint 10.17.0 and config-array 0.23.7 resolve the reviewed matcher, minimatch
11.0.15 with its matching helper 1.1.4, without overrides. Actual
ESLint/config-array glob selection, ignores, lint errors and bounded pattern
expansion are checked in both Node cohorts, together with the installed matcher
version. SDK runtime dependencies and Python wheel inputs retain their separate
qualification.

For Python, create an explicit normal CPython virtual environment and acquire
only the reviewed wheels before running source checks:

```sh
python -m venv /absolute/path/to/venv
/absolute/path/to/venv/bin/python -I -B packages/python/tools/install_dependencies.py \
  --wheelhouse /absolute/path/to/wheelhouse --fetch
/absolute/path/to/venv/bin/python -I -B packages/python/tools/dependencies.py --installed
/absolute/path/to/venv/bin/python -I -B packages/python/tools/generate.py --check
/absolute/path/to/venv/bin/python -I -B packages/python/tools/generate_mutations.py --check
/absolute/path/to/venv/bin/python -I -B packages/python/tools/generate_api.py --check
/absolute/path/to/venv/bin/python -I -B -m unittest discover -s packages/python/tests
```

On Windows, the virtual environment's interpreter is `Scripts/python.exe`.
Normal installation is offline; `--fetch` explicitly retrieves hash-locked
public wheels. Python's [dependency policy](packages/python/requirements/README.md)
covers its separate runtime/build/type-check graph. Package checks use flit_core
4.1.0 and ty 1.5.0, with positive and negative installed type consumers.

The Python CI producer builds one canonical wheel/sdist twice on Ubuntu with
CPython 3.12.15. Its downstream jobs run source/native checks and install those
same artifacts on Linux 3.12.15/3.13.16/3.14.8/3.15.0 and Windows
3.13.16/3.14.8/3.15.0. Official hosted inputs have no Windows 3.12.15 build;
bundled Windows 3.12.14 is a separate development check. Free-threaded, debug,
JIT, PyPy and alternate event-loop implementations are outside this cohort.
Workflow definition is not evidence that a run passed.

For Go, use version 1.26 or 1.27. The client needs no other module:

```sh
node packages/go/generate.mjs --check
cd packages/go && go vet ./... && go test -race ./...
```

For Java, use version 17 or later and Maven. The build downloads Jackson and the Maven
plugins, and stops when any other library would be added:

```sh
node packages/java/generate.mjs --check
cd packages/java && mvn verify
```

For .NET, use the .NET 10 SDK. Neither the client nor its tests use a package, and
`NuGet.config` has no source to add one from:

```sh
node packages/dotnet/generate.mjs --check
cd packages/dotnet && dotnet run --project tests
```

## Dependency license policy

The license gate binds the root lockfile to installed package names, versions
and exact license strings, including the declared workspace. It rejects extra
or missing packages, mismatched metadata, undeclared links and nonpublic
registry entries. Private package metadata does not bypass the gate. There is
no automatic exemption for a missing platform-optional package.

The admitted SPDX atoms are MIT, Apache-2.0, ISC, BSD-2-Clause, BSD-3-Clause,
0BSD, CC0-1.0, Python-2.0 and BlueOak-1.0.0. The bounded parser supports parentheses, AND and OR,
with AND taking precedence. License identifiers are case-insensitive; operators
are case-sensitive. Every AND branch must be admitted; OR requires an
admitted alternative. Thus `MIT OR GPL-3.0` and `MIT OR UNKNOWN` select MIT,
while `Apache-2.0 AND GPL-3.0` fails. Unknown atoms grant no permission.
Missing metadata, malformed expressions, WITH and unsupported operators fail.
The parser is limited to 4,096 characters, 256 tokens and 32 nested parentheses;
it does not implement the full SPDX grammar or substitute for legal review.

The [Blue Oak Model License](https://blueoakcouncil.org/license/1.0.0) requires
redistributed copies to include its license text or a link to it. Admitting a
dependency under this policy does not remove its notice obligations or replace
its license with the SDK's MIT license.

Run `npm run test:licenses` for the policy and synthetic locked-workspace
fixtures. Root `npm test` includes these checks before the TypeScript tests.
CI qualifies those policy tests on Node 22 and 24. The separate License Gate
checks installed dependency licenses without repeating the same policy tests.

## Security scanning

Every PR event, including title/body-only edits, runs the real required `Scan`.
Title/body-only edits use a separate concurrency group so they cannot cancel
an active source scan. Base retargets and unknown edit payloads retain the
source concurrency group.

The pinned `Semgrep` workflow defines the `Scan` check for pull-request events,
including drafts and forks, without branch or path filters, plus
merge-queue candidates, main pushes, manual dispatches and the weekly schedule.
It scans the eligible source tree with security-audit, OWASP, TypeScript,
Node.js, Python, Go, Java, C# and GitHub Actions rules. Findings, analysis errors and an empty
scan fail the check. Standard Semgrep language, size and ignore limits apply.
The workflow uses read-only repository permissions, installs no application
dependencies and needs no scanner account or cloud credentials.

Each run retains JSON/SARIF results, scanned-file counts, scanner version,
source and workflow identities, and exact rule snapshots with SHA-256 hashes
for 90 days. Manual dispatch accepts an optional full 40-character `revision`
commit SHA; that result is labeled retrospective and does not establish that
the original PR passed security analysis before merge. Repository rules require
the literal `Scan` check from GitHub Actions alongside independent review.

## Authentication

Supply an API key or caller-managed credential provider to the SDK. Keep
server credentials out of browser bundles. The SDK does not read CLI profiles,
launch Platform login, manage OAuth grants, or provision devices.

The approved source license is [MIT](LICENSE).

## Releases

A release publishes five clients from one approved commit, all with one version: the npm
package under the `beta` tag, the PyPI package as a pre-release, the Java library
`dev.bota:bota-api-sdk` on Maven Central, the .NET library `Bota.Api` on NuGet, and the Go
module as the tag `packages/go/vX.Y.Z-beta.N`. Java, .NET and Go join with the fifth beta.

npm, PyPI and NuGet trust the short-lived GitHub identity of `publish.yml`, so they need no token.
Maven Central has no such trust: its login and the signing key are secrets of the `release`
environment.

Publishing is off while `enabled` is `false` in `config/production-approval.json`.

1. **Prepare.** Describe the customer changes under `## Unreleased` in
   [CHANGELOG.md](CHANGELOG.md), then run the version command and open the release
   pull request. It changes only version files, their provenance and the changelog.

   ```sh
   node scripts/release/version.mjs X.Y.Z-beta.N
   ```

2. **Qualify.** After the merge, `release.yml` qualifies that commit, runs the dry run
   and keeps one candidate: the same npm tarball, wheel, source archive, Java files and
   NuGet package that were tested, plus a record with their digests and the checksum of the Go module.
3. **Approve.** The candidate waits on a release card. Nothing is tagged or uploaded
   before a person approves it. The candidate files expire after 90 days.
4. **Publish.** `publish.yml` stops before anything is public if a Maven Central secret is
   missing or NuGet does not trust it. Then it claims the approval, creates the tag `vX.Y.Z-beta.N`, uploads each file
   that is not already public, signs the Java files and creates the Go tag. Never create
   either tag by hand.
5. **Read back.** It waits up to half an hour until every registry, the index that `pip`
   reads and Go's checksum database list the new version. Then it downloads the public
   files, compares their bytes (for NuGet, which adds its own signature to every package, the
   bytes of everything else inside), checks that npm `latest` did not move and installs every
   package into an empty project.
6. **Finish.** If one registry fails, approve the same card again. A file that is already
   public with the same bytes is left alone; other bytes stop the release. No newer
   version can be released while an older one is only partly public.
7. **Record.** A GitHub pre-release holds the files, their digests, the digests
   of the customer API description and of the two first-beta descriptions, and the
   read-back result.

**Dry run.** Every pull request runs all steps up to the upload (`Release dry run`). To run
them for `main`, start `Release candidate` by hand; that never asks for approval.

The registries' build attestations name the `main` commit that `publish.yml` ran from. The
released source is the tagged commit. Only a beta version is accepted; a stable release
needs its own reviewed change.

An owner sets up these once, before the first release:

- a GitHub environment named `release` that allows only the `main` branch;
- a trusted publisher on npm and on PyPI for repository `bota-dev/api-sdk`, workflow
  `publish.yml` and environment `release`. On npm it must allow `npm publish`;
- four secrets in the `release` environment: `MAVEN_CENTRAL_USERNAME` and
  `MAVEN_CENTRAL_PASSWORD`, a Central Portal user token that may publish `dev.bota`, and
  `SIGNING_IN_MEMORY_KEY` and `SIGNING_IN_MEMORY_KEY_PASSWORD`, an armored GPG secret key
  whose public half is on a key server that Maven Central reads;
- a trusted publishing policy on NuGet for repository owner `bota-dev`, repository `api-sdk`,
  workflow file `publish.yml` and environment `release`, which may push new packages, and the
  variable `NUGET_USER` in the `release` environment with the NuGet user name of the person
  who made the policy;
- the release service connection, and then `enabled: true` in the approval file.

### Coordinated toolchain updates

Dependabot does not independently update TypeScript: the exact compiler is recorded in the read and mutation cohorts and their provenance. Compiler changes require coordinated regeneration and qualification of both cohorts; other dependency updates remain enabled.

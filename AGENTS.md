# Agent instructions

## Package Manager

- Use npm 11.17.0 workspaces with Node 22.23.2 or 24.19.0.
- Python uses normal CPython 3.12–3.15, explicit virtual environments and its own frozen public wheel locks; see the package README for exact CI versions and platform limits.
- Install from the root: `npm ci --ignore-scripts --no-audit --no-fund`.
- Run `npm run license-check`, `npm run lint`, `npm run check`, `npm test`, and `npm run build`.
- Keep installs frozen; never replace failed `npm ci` with `npm install`.

## Key Conventions

- Read [ARCHITECTURE.md](ARCHITECTURE.md) and the affected package instructions before changing behavior.
- Preserve the pinned public-contract input, generated provenance and exact wire values; regenerate instead of hand-editing outputs.
- Keep HTTP policy in the maintained runtime and authorization on the backend.
- `contract/` holds the pinned customer description, the operation table, its readable copy, the shared cases and the examples for typed clients. `webhook-cases.json` holds the shared webhook signature cases and is edited by hand. Change the others only with `contract/refresh.mjs` and `node contract/operations.mjs`, then regenerate every client. A grouped method or paging method comes from the table, never from a hand-written list.
- Every client must pass every case in `contract/cases.json` that its language can write. Add a rule that the clients share as a case there, not as a test in one language.
- Keep credentials explicit; no CLI-store reads, browser login, private-package credentials or committed `.npmrc`.
- TypeScript lives in `packages/typescript`; async Python lives in `packages/python`; Go, Java and .NET, which are not released, live in `packages/go`, `packages/java` and `packages/dotnet`. Declare supported cohorts and verify shared plus native cases before claiming parity.
- For Go, run `node packages/go/generate.mjs`, `gofmt -w packages/go`, `go vet ./...` and `go test -race ./...`. It uses only the standard library; keep it so. Never create a `packages/go/v...` tag by hand: that tag releases it, and only `publish.yml` makes it.
- For Java, run `node packages/java/generate.mjs` and `mvn verify` in `packages/java`. Its only dependency is Jackson, and the build refuses any other one. The tests are plain classes, because the licenses of JUnit are not admitted.
- For .NET, run `node packages/dotnet/generate.mjs`, `dotnet format whitespace`, `dotnet run --project tests` and, for a packaging change, `dotnet pack src/Bota.Api.csproj` in `packages/dotnet`. Neither the client nor its tests use a package, and `NuGet.config` has no source; keep it so.
- Use Python's explicit hash-locked wheel installer, generator checks, unit tests, ty and packed-consumer runner. Keep canonical package production separate from same-artifact runtime qualification.
- Source is MIT. The npm, PyPI, Maven Central, NuGet and Go packages are beta, share the version in `release.json` and are released together (Java, .NET and Go from the fifth beta); follow [Releases](README.md#releases).
- Change a version only with `node scripts/release/version.mjs`; `npm run test:release` tests the release scripts. List each new file that holds the version in its `versionFiles`.
- Add customer-visible changes to `## Unreleased` in `CHANGELOG.md` in the same PR.
- Never publish, create a release tag or start `publish.yml` by hand, and never add a registry token. The one exception is the four Maven Central secrets of the `release` environment, which only an owner sets and only `publish.yml` reads. Do not rename `publish.yml` or the `release` environment: npm, PyPI and NuGet trust those names.
- Preserve the installed dependency license gate; review dependency and lock changes together.
- Use root flat-config ESLint for maintained JavaScript and strict package checks for TypeScript; exclude generated outputs from lint.
- Update documentation affected by a change; keep task history and receipts out of entry guides.
- Keep source, CI, package publication, deployment and physical acceptance claims separate.
- Follow the owner's verified integration-branch delivery preference; do not force-push or create a PR unless requested.

## Local Skills

- No repository-local skills are bundled.
- Use installed `bota-skills:compound-engineering` for design comparison and completion review.
- Use installed `bota-skills:bota-cicd` for workflows and `bota-skills:new-repo-generator` for repository/package setup.
- Use installed `bota-skills:agents-md` when maintaining these instructions.

## Commit Attribution

- Include the actual AI author's co-author trailer on AI-authored commits.
- Codex example: `Co-Authored-By: Codex <noreply@openai.com>`.

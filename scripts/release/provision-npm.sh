#!/usr/bin/env bash
# Downloads the npm version this repository uses, checks its digest and prints its path as a step output.
set -euo pipefail
tool_root="$RUNNER_TEMP/api-sdk-npm"
mkdir -p "$tool_root"
env -i PATH="$PATH" curl -q --proto '=https' --tlsv1.2 --fail --silent --show-error --retry 3 \
  https://registry.npmjs.org/npm/-/npm-11.17.0.tgz --output "$tool_root/npm.tgz"
printf '%s  %s\n' \
  '3eeaf18997b11070d313849268b23766b9db0068997dec9471073170fe43fa17f2b4d0337bf0f52330ee2274e7f5754b21b01052742e48f5c9c74d8b1e32ef43' \
  "$tool_root/npm.tgz" | sha512sum --check --status
tar --extract --gzip --file "$tool_root/npm.tgz" --directory "$tool_root" --no-same-owner
printf 'cli=%s\n' "$tool_root/package/bin/npm-cli.js" >> "$GITHUB_OUTPUT"

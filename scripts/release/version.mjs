// The one version of all released packages lives in release.json; this command writes it everywhere else.
//   node scripts/release/version.mjs X.Y.Z-beta.N [--date YYYY-MM-DD]   propose a release
//   node scripts/release/version.mjs --check                            fail if any file disagrees
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));
export const versionFiles = [
  'packages/typescript/README.md', 'packages/typescript/ci.mjs', 'packages/typescript/ci.test.mjs',
  'packages/typescript/package-consumer.mjs', 'packages/typescript/package-policy.mjs', 'packages/typescript/package.json',
  'packages/typescript/package.test.mjs', 'packages/typescript/verify-package.mjs',
  'packages/python/README.md', 'packages/python/pyproject.toml', 'packages/python/src/bota_api_sdk/__init__.py',
  'packages/python/tests/package_consumer.py', 'packages/python/tests/test_package_policy.py',
  'packages/python/tools/dependencies.py', 'packages/python/tools/package_policy.py', 'packages/java/pom.xml',
  'packages/java/README.md', 'packages/go/README.md', 'packages/dotnet/README.md', 'packages/dotnet/src/Bota.Api.csproj',
];
// These may name any version: the source itself, the history, dated records and the locks' third-party entries.
const otherVersions = /^(?:release\.json|CHANGELOG\.md|package-lock\.json|docs\/reviews\/.*|packages\/python\/requirements\/.*|scripts\/release\/.*\.test\.mjs)$/;
// The provenance files record the lock and manifest digests, so they follow every version change, in this order.
export const generators = ['generate.mjs', 'generate-mutations.mjs', 'generate-api.mjs', 'generate-client.mjs',
  'conformance/provenance.mjs', 'mutations/provenance.mjs', 'runtime-provenance.mjs'];

/** Only a beta may be written: leaving beta is the owner's decision, and changes more than a version. */
export function parseVersion(npm) {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-beta\.(0|[1-9]\d*)$/.exec(npm);
  assert.ok(match, 'The version must look like X.Y.Z-beta.N');
  return { npm, python: `${match[1]}.${match[2]}.${match[3]}b${match[4]}`, parts: match.slice(1).map(Number) };
}

export function compareVersions(a, b) {
  const [left, right] = [parseVersion(a).parts, parseVersion(b).parts];
  const n = left.findIndex((part, index) => part !== right[index]);
  return n < 0 ? 0 : left[n] - right[n];
}

const literal = text => new RegExp(`(?<![\\d.])${text.replaceAll('.', '\\.')}(?!\\d)`, 'g');
const anyBeta = /(?<![\d.])\d+\.\d+\.\d+(?:-beta\.|b)\d+(?!\d)/g;

export function readRelease(root = repositoryRoot) {
  const release = JSON.parse(readFileSync(join(root, 'release.json'), 'utf8'));
  assert.deepEqual(Object.keys(release), ['version', 'date'], 'release.json holds only a version and a date');
  assert.ok(release.date === null || isDate(release.date), 'The release date must be YYYY-MM-DD or null');
  return { ...parseVersion(release.version), date: release.date };
}

const isDate = text => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);
const heading = (version, date) => `## ${version} (${date})`;

/** The changelog text of one version, or of the unreleased section. */
export function changelogSection(changelog, title) {
  const lines = changelog.split('\n');
  const start = lines.indexOf(title.startsWith('## ') ? title : `## ${title}`);
  if (start < 0) return null;
  const end = lines.findIndex((line, index) => index > start && line.startsWith('## '));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim();
}

export function releaseNotes(version, date, root = repositoryRoot) {
  const notes = date && changelogSection(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), heading(version, date));
  assert.ok(notes, `CHANGELOG.md has no dated entry for ${version}`);
  return notes;
}

export function checkVersion(root = repositoryRoot) {
  const release = readRelease(root);
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  assert.equal(lock.packages['packages/typescript'].version, release.npm, 'package-lock.json has another version');
  const tracked = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
    .split('\0').filter(name => name && !otherVersions.test(name));
  const found = new Set();
  for (const name of tracked) {
    let bytes;
    try { bytes = readFileSync(join(root, name)); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    if (bytes.includes(0)) continue;
    for (const [value] of bytes.toString('utf8').matchAll(anyBeta)) {
      if (value === release.npm || value === release.python) found.add(name);
      else assert.ok(!versionFiles.includes(name), `${name} has the version ${value}, not ${release.npm}`);
    }
  }
  assert.deepEqual([...found].sort(), [...versionFiles].sort(), 'The files that hold the version differ from versionFiles');
  const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
  if (release.date) releaseNotes(release.npm, release.date, root);
  else assert.ok(!changelog.includes(`\n## ${release.npm} (`), 'CHANGELOG.md dates a version that release.json does not');
  return release;
}

export function setVersion(next, date, root = repositoryRoot) {
  const current = readRelease(root);
  const target = parseVersion(next);
  assert.ok(isDate(date), 'The release date must be YYYY-MM-DD');
  const order = compareVersions(target.npm, current.npm);
  assert.ok(order > 0 || (order === 0 && current.date === null), `The version must be newer than ${current.npm}`);
  const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
  assert.ok(changelogSection(changelog, 'Unreleased'), 'Write the customer changes under "## Unreleased" in CHANGELOG.md first');
  for (const name of versionFiles) {
    const text = readFileSync(join(root, name), 'utf8');
    const written = text.replace(literal(current.npm), target.npm).replace(literal(current.python), target.python);
    assert.ok(order === 0 || written !== text, `${name} does not hold ${current.npm}`);
    writeFileSync(join(root, name), written);
  }
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  lock.packages['packages/typescript'].version = target.npm;
  writeFileSync(join(root, 'package-lock.json'), `${JSON.stringify(lock, null, 2)}\n`);
  writeFileSync(join(root, 'CHANGELOG.md'), changelog.replace('\n## Unreleased\n', `\n## Unreleased\n\n${heading(target.npm, date)}\n`));
  writeFileSync(join(root, 'release.json'), `${JSON.stringify({ version: target.npm, date }, null, 2)}\n`);
  return target;
}

function main(args) {
  if (args.length === 1 && args[0] === '--check') {
    const { npm, python, date } = checkVersion();
    return console.log(`npm ${npm} and PyPI ${python}: every file agrees; ${date ? `release dated ${date}` : 'no release proposed'}.`);
  }
  assert.ok(args.length === 1 || (args.length === 3 && args[1] === '--date'), 'Usage: version.mjs VERSION [--date YYYY-MM-DD] | --check');
  setVersion(args[0], args[2] ?? new Date().toISOString().slice(0, 10));
  for (const name of generators) {
    execFileSync(process.execPath, [name], { cwd: join(repositoryRoot, 'packages/typescript'), stdio: ['ignore', 'ignore', 'inherit'] });
  }
  const { npm, python, date } = checkVersion();
  console.log(`Wrote npm ${npm} and PyPI ${python}, dated ${date}. Review the diff and open the release pull request.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; }
}

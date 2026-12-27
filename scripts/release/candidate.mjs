// A release candidate is the three files that CI qualified for one commit, plus the record that names them.
//   node scripts/release/candidate.mjs assemble TYPESCRIPT_ARTIFACT PYTHON_ARTIFACT OUTPUT
//   node scripts/release/candidate.mjs smoke CANDIDATE [--published]     clean installs, from the files or the registries
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { parseVersion, readRelease, repositoryRoot } from './version.mjs';

export const npmPackage = '@bota.dev/api-sdk', pypiPackage = 'bota-api-sdk';
export const recordName = 'release-record.json';
// The offline checks that an installed package must pass. They belong to one version, so they travel with its files.
const checks = { 'package-consumer.mjs': 'packages/typescript/package-consumer.mjs', 'package_consumer.py': 'packages/python/tests/package_consumer.py' };
export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));

export function fileNames({ npm, python }) {
  return { npm: `bota.dev-api-sdk-${npm}.tgz`, wheel: `bota_api_sdk-${python}-py3-none-any.whl`, sdist: `bota_api_sdk-${python}.tar.gz` };
}

/** Copies the qualified files and writes the record; anything the receipts do not vouch for stops the release. */
export function assemble({ typescript, python, output, commit, root = repositoryRoot }) {
  const release = readRelease(root);
  const names = fileNames(release);
  const ts = readJson(join(typescript, 'qualification-receipt.json')), py = readJson(join(python, 'qualification-receipt.json'));
  for (const receipt of [ts, py]) {
    assert.ok(receipt.source.commit === commit && receipt.source.dirty === false, 'The package was not qualified from this clean commit');
  }
  assert.ok(ts.package.name === npmPackage && ts.package.version === release.npm, 'The npm package has another name or version');
  assert.ok(py.package.name === pypiPackage && py.package.version === release.python, 'The PyPI package has another name or version');
  const sources = [
    ['npm', names.npm, join(typescript, 'candidate.tgz'), ts.tarball.sha256],
    ['pypi', names.wheel, join(python, names.wheel), py.artifacts.wheel_sha256],
    ['pypi', names.sdist, join(python, names.sdist), py.artifacts.sdist_sha256],
  ];
  mkdirSync(output);
  const files = sources.map(([channel, name, path, expected]) => {
    const bytes = readFileSync(path);
    assert.equal(sha256(bytes), expected, `${name} is not the file that was qualified`);
    copyFileSync(path, join(output, name));
    return { channel, name, bytes: bytes.length, sha256: expected,
      ...(channel === 'npm' ? { integrity: `sha512-${createHash('sha512').update(bytes).digest('base64')}` } : {}) };
  });
  const consumerChecks = Object.entries(checks).map(([name, path]) => {
    copyFileSync(join(root, path), join(output, name));
    return { name, sha256: sha256(readFileSync(join(output, name))) };
  });
  // The first-beta reads and writes are generated from two reviewed commits of the public API description.
  const contract = (cohort, description) => {
    const { source } = readJson(join(root, 'packages/typescript', cohort));
    const bytes = gunzipSync(readFileSync(join(root, 'packages/typescript', description)));
    return { version: JSON.parse(bytes).info.version, sha256: source.sha256, commit: source.commit };
  };
  // Every grouped method comes from the pinned customer description.
  const customer = () => {
    const pin = readJson(join(root, 'contract/pin.json'));
    const bytes = readFileSync(join(root, 'contract/customer-openapi.json'));
    assert.equal(sha256(bytes), pin.sha256, 'The customer API description is not the pinned one');
    return { version: JSON.parse(bytes).info.version, sha256: pin.sha256, commit: pin.source.commit };
  };
  const record = { format: 1, repository: 'bota-dev/api-sdk', commit, version: release.npm, pythonVersion: release.python, date: release.date,
    apiContract: { customer: customer(), reads: contract('cohort.json', 'source-openapi.json.gz'),
      writes: contract('mutation-cohort.json', 'mutation-source-openapi.json.gz') }, files, consumerChecks };
  writeFileSync(join(output, recordName), `${JSON.stringify(record, null, 2)}\n`);
  return record;
}

/** Reads a candidate back and proves that it holds exactly its recorded files. */
export function loadCandidate(directory, expectedSha256 = undefined) {
  const bytes = readFileSync(join(directory, recordName));
  const digest = sha256(bytes);
  assert.ok(expectedSha256 === undefined || digest === expectedSha256, 'This is not the approved candidate');
  const record = JSON.parse(bytes);
  const names = fileNames(parseVersion(record.version));
  assert.deepEqual(record.files.map(file => file.name), Object.values(names), 'The candidate has other files');
  assert.deepEqual(record.consumerChecks.map(file => file.name), Object.keys(checks), 'The candidate has other checks');
  assert.deepEqual(readdirSync(directory).sort(), [...Object.values(names), ...Object.keys(checks), recordName].sort(), 'The candidate directory has other files');
  for (const file of [...record.files, ...record.consumerChecks]) assert.equal(sha256(readFileSync(join(directory, file.name))), file.sha256, `${file.name} changed`);
  return { record, digest };
}

// Installs run without the job's tokens or a personal package configuration.
const clean = extra => ({ ...Object.fromEntries(Object.entries(process.env).filter(([key]) => ['PATH', 'TMPDIR', 'LANG'].includes(key))), ...extra });

/** Installs both packages into empty projects and runs the candidate's own offline consumer checks there. */
export function smoke({ candidate, version, published, node = process.execPath, npmCli, python }) {
  const { npm, python: pythonVersion } = parseVersion(version);
  const run = (command, args, cwd) => execFileSync(command, args, { cwd, encoding: 'utf8', timeout: 300000, stdio: ['ignore', 'pipe', 'inherit'],
    env: clean({ HOME: cwd, PIP_CONFIG_FILE: '/dev/null', PIP_DISABLE_PIP_VERSION_CHECK: '1' }) });
  const names = fileNames({ npm, python: pythonVersion });
  const project = mkdtempSync(join(tmpdir(), 'bota-api-sdk-npm-'));
  writeFileSync(join(project, 'package.json'), '{"private":true,"type":"module"}\n');
  run(node, [npmCli, 'install', '--ignore-scripts', '--no-audit', '--no-fund', '--registry=https://registry.npmjs.org', '--save-exact',
    published ? `${npmPackage}@${npm}` : resolve(candidate, names.npm)], project);
  copyFileSync(join(candidate, 'package-consumer.mjs'), join(project, 'package-consumer.mjs'));
  run(node, ['package-consumer.mjs'], project);
  console.log(`npm ${npm}: clean install passed`);
  // The wheel is what most customers get; from PyPI the source archive is installed too.
  for (const kind of published ? ['wheel', 'sdist'] : ['wheel']) {
    const directory = mkdtempSync(join(tmpdir(), `bota-api-sdk-${kind}-`));
    const executable = join(directory, 'venv/bin/python');
    run(python, ['-I', '-m', 'venv', join(directory, 'venv')], directory);
    const pip = args => run(executable, ['-I', '-m', 'pip', '--isolated', 'install', '--no-cache-dir', '--index-url', 'https://pypi.org/simple', ...args], directory);
    if (published) pip([...(kind === 'wheel' ? ['--only-binary', ':all:'] : ['--no-binary', pypiPackage]), `${pypiPackage}==${pythonVersion}`]);
    else {
      pip(['--only-binary', ':all:', '--require-hashes', '-r', join(repositoryRoot, 'packages/python/requirements/runtime.txt')]);
      pip(['--no-deps', resolve(candidate, names.wheel)]);
    }
    copyFileSync(join(candidate, 'package_consumer.py'), join(directory, 'package_consumer.py'));
    run(executable, ['-I', 'package_consumer.py', '--runtime-only'], directory);
    console.log(`PyPI ${pythonVersion} ${kind}: clean install passed`);
  }
}

function main([command, ...args], env = process.env) {
  if (command === 'assemble' && args.length === 3) {
    const [typescript, python, output] = args;
    const record = assemble({ typescript, python, output, commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() });
    return console.log(JSON.stringify(record, null, 2));
  }
  const [candidate, flag] = args;
  assert.ok(command === 'smoke' && candidate && (flag === undefined || flag === '--published'), 'Usage: candidate.mjs assemble TYPESCRIPT PYTHON OUTPUT | smoke CANDIDATE [--published]');
  smoke({ candidate, published: Boolean(flag), version: loadCandidate(candidate).record.version, npmCli: env.SDK_NPM_CLI, python: env.PYTHON_EXE });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; }
}

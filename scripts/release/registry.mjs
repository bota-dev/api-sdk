// What npm and PyPI hold for one version, compared with the candidate. Read only: it publishes nothing.
//   node scripts/release/registry.mjs plan CANDIDATE [--rehearsal]   what a release would publish now
//   node scripts/release/registry.mjs verify CANDIDATE               wait for, download and compare the public files
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { loadCandidate, npmPackage, pypiPackage, sha256 } from './candidate.mjs';
import { taggedCommit } from './github.mjs';
import { compareVersions } from './version.mjs';

const isBeta = version => /^\d+\.\d+\.\d+-beta\.\d+$/.test(version);
// pip installs from this index, which is cached for each Accept value, so it is asked the way pip asks.
const pipAccept = 'application/vnd.pypi.simple.v1+json, application/vnd.pypi.simple.v1+html; q=0.1, text/html; q=0.01';
const fromPython = version => version.replace(/^(\d+\.\d+\.\d+)b(\d+)$/, '$1-beta.$2');

/** A 404 means "not there"; every other failure stops the release rather than looking like an empty registry. */
export async function getJson(url, { fetchImpl = fetch, wait = sleep, accept = 'application/json' } = {}) {
  for (let attempt = 1; ; attempt++) {
    let failure;
    try {
      const response = await fetchImpl(url, { headers: { accept }, redirect: 'error', signal: AbortSignal.timeout(20000) });
      if (response.status === 404) return null;
      if (response.ok) return await response.json();
      failure = `HTTP ${response.status}`;
    } catch (error) { failure = error.name; }
    assert.ok(attempt < 4, `${new URL(url).hostname} did not answer (${failure})`);
    await wait(attempt * 2000);
  }
}

/**
 * Compares both registries with the candidate. A file that is there with the same digest is left alone; one with
 * other bytes stops the release, because a published version can never be replaced.
 */
export async function inspect(record, options = {}) {
  const [npm, project, release] = [
    await getJson(`https://registry.npmjs.org/${encodeURIComponent(npmPackage)}`, options),
    await getJson(`https://pypi.org/pypi/${pypiPackage}/json`, options),
    await getJson(`https://pypi.org/pypi/${pypiPackage}/${record.pythonVersion}/json`, options),
  ];
  const conflicts = [];
  const [tarball, ...distributions] = record.files;
  const published = npm?.versions?.[record.version];
  if (published && published.dist.integrity !== tarball.integrity) conflicts.push(`npm already has other bytes for ${record.version}`);
  const uploaded = new Map((release?.urls ?? []).map(file => [file.filename, file]));
  for (const name of uploaded.keys()) if (!distributions.some(file => file.name === name)) conflicts.push(`PyPI has an unknown file ${name}`);
  for (const file of distributions) {
    const digest = uploaded.get(file.name)?.digests.sha256;
    if (digest && digest !== file.sha256) conflicts.push(`PyPI already has other bytes for ${file.name}`);
  }
  const onNpm = Object.keys(npm?.versions ?? {}).filter(isBeta);
  const onPypi = Object.entries(project?.releases ?? {}).map(([version, files]) => [fromPython(version), files.length]).filter(([version]) => isBeta(version));
  // One release goes to both registries, so an older version that only one of them holds must be finished first.
  const complete = new Set(onPypi.filter(([version, count]) => count >= 2 && onNpm.includes(version)).map(([version]) => version));
  for (const version of new Set([...onNpm, ...onPypi.map(([name]) => name)])) {
    const order = compareVersions(version, record.version);
    if (order > 0) conflicts.push(`${version} is already public and newer`);
    if (order < 0 && !complete.has(version)) conflicts.push(`${version} is only partly released; finish it first`);
  }
  return {
    conflicts, tags: npm?.['dist-tags'] ?? {}, npmVersions: Object.keys(npm?.versions ?? {}), npmExists: npm !== null, pypiExists: project !== null,
    npm: { held: Boolean(published), url: published?.dist.tarball },
    pypi: { held: distributions.every(file => uploaded.has(file.name)), missing: distributions.filter(file => !uploaded.has(file.name)).map(file => file.name),
      urls: Object.fromEntries([...uploaded].map(([name, file]) => [name, file.url])) },
  };
}

export function describe(record, state) {
  const line = (name, held, detail) => `${name}: ${held ? 'already public with the same bytes, left alone' : `to publish${detail}`}`;
  return [line(`npm ${npmPackage}@${record.version}`, state.npm.held, ' under the beta tag'),
    line(`PyPI ${pypiPackage}==${record.pythonVersion}`, state.pypi.held, state.pypi.missing.length < 2 ? ` (${state.pypi.missing.join(', ')})` : ' as a pre-release')];
}

async function download(url, host, { fetchImpl = fetch } = {}) {
  assert.equal(new URL(url).hostname, host, 'The registry names an unexpected download host');
  const response = await fetchImpl(url, { redirect: 'error', signal: AbortSignal.timeout(60000) });
  assert.ok(response.ok, `${host} did not serve the file (HTTP ${response.status})`);
  return Buffer.from(await response.arrayBuffer());
}

/** Whether pip can already find both files. PyPI lists a new version here later than on its project page. */
async function indexed(record, options) {
  const index = await getJson(`https://pypi.org/simple/${pypiPackage}/`, { ...options, accept: pipAccept });
  const listed = new Set((index?.files ?? []).map(file => file.filename));
  return record.files.filter(file => file.channel === 'pypi').every(file => listed.has(file.name));
}

/** New versions take a while to appear, so this waits up to fifteen minutes, then compares the downloaded bytes. */
export async function verifyPublished(record, options = {}) {
  const { wait = sleep, attempts = 60 } = options;
  let state, installable;
  for (let attempt = 1; ; attempt++) {
    state = await inspect(record, options);
    assert.deepEqual(state.conflicts, []);
    installable = await indexed(record, options);
    if (state.npm.held && state.pypi.held && installable && state.tags.beta === record.version) break;
    assert.ok(attempt < attempts, `Not public yet: ${[!state.npm.held && 'npm', !state.pypi.held && 'PyPI', !installable && 'PyPI index for pip', state.tags.beta !== record.version && 'npm beta tag'].filter(Boolean).join(', ')}`);
    await wait(15000);
  }
  // npm gives "latest" to the first version of a new package; after that a beta must never take it.
  assert.ok(state.tags.latest !== record.version || state.npmVersions.length === 1, 'The npm "latest" tag moved to a beta version');
  for (const file of record.files) {
    const bytes = file.channel === 'npm' ? await download(state.npm.url, 'registry.npmjs.org', options)
      : await download(state.pypi.urls[file.name], 'files.pythonhosted.org', options);
    assert.equal(sha256(bytes), file.sha256, `The public ${file.name} has other bytes`);
  }
  return { version: record.version, pythonVersion: record.pythonVersion, npmTags: state.tags,
    files: record.files.map(({ channel, name, sha256: digest }) => ({ channel, name, sha256: digest })) };
}

async function main([command, directory, flag], env = process.env) {
  const { record, digest } = loadCandidate(directory);
  const say = text => { console.log(text); if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${text}\n\n`); };
  if (command === 'verify') return console.log(JSON.stringify(await verifyPublished(record), null, 2));
  assert.ok(command === 'plan' && (flag === undefined || flag === '--rehearsal'), 'Usage: registry.mjs plan CANDIDATE [--rehearsal] | verify CANDIDATE');
  // A tagged version is released from its tagged commit only.
  const tagged = await taggedCommit(record.version);
  if (flag && tagged && tagged !== record.commit) {
    return say(`Version ${record.version} is already released from ${tagged}. This commit can be released only as a new version.`);
  }
  assert.ok(tagged === null || tagged === record.commit, `v${record.version} belongs to another commit`);
  const state = await inspect(record);
  say([`Candidate ${record.version} from ${record.commit} (record SHA-256 ${digest})`, ...describe(record, state).map(line => `- ${line}`),
    ...state.conflicts.map(text => `- STOP: ${text}`)].join('\n'));
  assert.deepEqual(state.conflicts, [], 'This version cannot be released');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}

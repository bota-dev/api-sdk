// What npm, PyPI, Maven Central, NuGet and Go hold for one version, compared with the candidate. Read only: it publishes nothing.
//   node scripts/release/registry.mjs plan CANDIDATE [--rehearsal]   what a release would publish now
//   node scripts/release/registry.mjs verify CANDIDATE               wait for, download and compare the public files
import assert from 'node:assert/strict';
import { appendFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { loadCandidate, mavenArtifact, mavenGroup, npmPackage, nugetPackage, nupkgContent, pypiPackage, sha256 } from './candidate.mjs';
import { github, goTagPrefix, taggedCommit } from './github.mjs';
import { compareVersions } from './version.mjs';

const central = `https://repo1.maven.org/maven2/${mavenGroup.replaceAll('.', '/')}/${mavenArtifact}`;
const nuget = `https://api.nuget.org/v3-flatcontainer/${nugetPackage.toLowerCase()}`;
// Java, .NET and Go joined after this version. It is written in two parts so that the version command leaves it alone.
const lastOfTwo = `0.1.0-beta.${3}`;
const isBeta = version => /^\d+\.\d+\.\d+-beta\.\d+$/.test(version);
// pip installs from this index, which is cached for each Accept value, so it is asked the way pip asks.
const pipAccept = 'application/vnd.pypi.simple.v1+json, application/vnd.pypi.simple.v1+html; q=0.1, text/html; q=0.01';
const fromPython = version => version.replace(/^(\d+\.\d+\.\d+)b(\d+)$/, '$1-beta.$2');

/** A 404 means "not there"; every other failure stops the release rather than looking like an empty registry. */
export async function getPublic(url, read, { fetchImpl = fetch, wait = sleep, accept = '*/*' } = {}) {
  for (let attempt = 1; ; attempt++) {
    let failure;
    try {
      const response = await fetchImpl(url, { headers: { accept }, redirect: 'error', signal: AbortSignal.timeout(20000) });
      if (response.status === 404 || response.status === 410) return null;
      if (response.ok) return await read(response);
      failure = `HTTP ${response.status}`;
    } catch (error) { failure = error.name; }
    assert.ok(attempt < 4, `${new URL(url).hostname} did not answer (${failure})`);
    await wait(attempt * 2000);
  }
}

export const getJson = (url, options = {}) => getPublic(url, response => response.json(), { accept: 'application/json', ...options });
const getText = (url, options) => getPublic(url, response => response.text(), options);
const getBytes = (url, options) => getPublic(url, async response => Buffer.from(await response.arrayBuffer()), options);

/** The content digest of a package that was downloaded from nuget.org. */
function contentOf(bytes) {
  const directory = mkdtempSync(join(tmpdir(), 'bota-nuget-'));
  try {
    writeFileSync(join(directory, 'package.zip'), bytes);
    return nupkgContent(join(directory, 'package.zip'));
  } finally { rmSync(directory, { recursive: true, force: true }); }
}

/**
 * Compares every registry with the candidate. A file that is there with the same digest is left alone; one with
 * other bytes stops the release, because a published version can never be replaced. For Go, the tag is the publication;
 * the module proxy is not asked here, because it remembers for a while that a version was missing.
 */
export async function inspect(record, options = {}) {
  const { api = github } = options;
  const javaFiles = record.files.filter(file => file.channel === 'maven');
  const library = record.files.find(file => file.channel === 'nuget');
  const [npm, project, release, metadata, goTags, nugetIndex, nugetBytes, ...javaBytes] = [
    await getJson(`https://registry.npmjs.org/${encodeURIComponent(npmPackage)}`, options),
    await getJson(`https://pypi.org/pypi/${pypiPackage}/json`, options),
    await getJson(`https://pypi.org/pypi/${pypiPackage}/${record.pythonVersion}/json`, options),
    await getText(`${central}/maven-metadata.xml`, options),
    await api(`git/matching-refs/tags/${goTagPrefix}v?per_page=100`),
    await getJson(`${nuget}/index.json`, options),
    await getBytes(`${nuget}/${record.version}/${nugetPackage.toLowerCase()}.${record.version}.nupkg`, options),
    ...await Promise.all(javaFiles.map(file => getBytes(`${central}/${record.version}/${file.name}`, options))),
  ];
  const conflicts = [];
  const tarball = record.files.find(file => file.channel === 'npm'), distributions = record.files.filter(file => file.channel === 'pypi');
  const published = npm?.versions?.[record.version];
  if (published && published.dist.integrity !== tarball.integrity) conflicts.push(`npm already has other bytes for ${record.version}`);
  const uploaded = new Map((release?.urls ?? []).map(file => [file.filename, file]));
  for (const name of uploaded.keys()) if (!distributions.some(file => file.name === name)) conflicts.push(`PyPI has an unknown file ${name}`);
  for (const file of distributions) {
    const digest = uploaded.get(file.name)?.digests.sha256;
    if (digest && digest !== file.sha256) conflicts.push(`PyPI already has other bytes for ${file.name}`);
  }
  const onCentral = javaFiles.filter((_, index) => javaBytes[index] !== null);
  for (const [index, file] of javaFiles.entries()) {
    if (javaBytes[index] && sha256(javaBytes[index]) !== file.sha256) conflicts.push(`Maven Central already has other bytes for ${file.name}`);
  }
  if (nugetBytes && contentOf(nugetBytes) !== library.content) conflicts.push(`NuGet already has other content for ${library.name}`);
  const goVersions = new Map((goTags ?? []).map(({ ref, object }) => [ref.slice(`refs/tags/${goTagPrefix}v`.length), object]));
  const goTag = goVersions.get(record.version);
  if (goTag && (goTag.type !== 'commit' || goTag.sha !== record.commit)) conflicts.push(`The Go tag for ${record.version} belongs to another commit`);
  const onNpm = Object.keys(npm?.versions ?? {}).filter(isBeta);
  const onPypi = Object.entries(project?.releases ?? {}).map(([version, files]) => [fromPython(version), files.length]).filter(([version]) => isBeta(version));
  const onMaven = [...(metadata ?? '').matchAll(/<version>([^<]+)<\/version>/g)].map(match => match[1]).filter(isBeta);
  const onNuget = (nugetIndex?.versions ?? []).filter(isBeta), onGo = [...goVersions.keys()].filter(isBeta);
  // One release goes everywhere, so an older version that is missing somewhere must be finished first.
  const whole = [onNpm, onPypi.filter(([, count]) => count >= 2).map(([version]) => version), onMaven, onNuget, onGo];
  for (const version of new Set([...onNpm, ...onPypi.map(([name]) => name), ...onMaven, ...onNuget, ...onGo])) {
    const order = compareVersions(version, record.version);
    const expected = compareVersions(version, lastOfTwo) > 0 ? whole : whole.slice(0, 2);
    if (order > 0) conflicts.push(`${version} is already public and newer`);
    if (order < 0 && !expected.every(versions => versions.includes(version))) conflicts.push(`${version} is only partly released; finish it first`);
  }
  return {
    conflicts, tags: npm?.['dist-tags'] ?? {}, npmVersions: Object.keys(npm?.versions ?? {}), npmExists: npm !== null, pypiExists: project !== null,
    npm: { held: Boolean(published), url: published?.dist.tarball },
    pypi: { held: distributions.every(file => uploaded.has(file.name)), missing: distributions.filter(file => !uploaded.has(file.name)).map(file => file.name),
      urls: Object.fromEntries([...uploaded].map(([name, file]) => [name, file.url])) },
    // Central publishes a version as a whole, so one visible file means that the others are on their way.
    maven: { held: onCentral.length > 0, complete: onCentral.length === javaFiles.length },
    nuget: { held: onNuget.includes(record.version) || nugetBytes !== null, complete: onNuget.includes(record.version) && nugetBytes !== null },
    go: { held: Boolean(goTag) },
  };
}

export function describe(record, state) {
  const line = (name, held, detail) => `${name}: ${held ? 'already public with the same bytes, left alone' : `to publish${detail}`}`;
  return [line(`npm ${npmPackage}@${record.version}`, state.npm.held, ' under the beta tag'),
    line(`PyPI ${pypiPackage}==${record.pythonVersion}`, state.pypi.held, state.pypi.missing.length < 2 ? ` (${state.pypi.missing.join(', ')})` : ' as a pre-release'),
    line(`Maven Central ${mavenGroup}:${mavenArtifact}:${record.version}`, state.maven.held, ''),
    line(`NuGet ${nugetPackage} ${record.version}`, state.nuget.held, ''),
    line(`Go ${record.goModule.path}@${record.goModule.version}`, state.go.held, ' as a tag')];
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

/** Whether customers of the Go client get the qualified source: the public checksum database must name the same sum. */
async function summed({ goModule: { path, version, sum } }, options) {
  const text = await getText(`https://sum.golang.org/lookup/${path}@${version}`, options);
  const found = text?.split('\n').find(line => line.startsWith(`${path} ${version} `));
  assert.ok(!found || found === `${path} ${version} ${sum}`, 'Go has another source for this version');
  return Boolean(found);
}

/** New versions take a while to appear, so this waits up to half an hour, then compares the downloaded bytes. */
export async function verifyPublished(record, options = {}) {
  const { wait = sleep, attempts = 120 } = options;
  let state;
  for (let attempt = 1; ; attempt++) {
    state = await inspect(record, options);
    assert.deepEqual(state.conflicts, []);
    const checks = { npm: state.npm.held, PyPI: state.pypi.held, 'PyPI index for pip': await indexed(record, options), 'npm beta tag': state.tags.beta === record.version,
      'Maven Central': state.maven.complete, NuGet: state.nuget.complete, Go: state.go.held && await summed(record, options) };
    const waiting = Object.keys(checks).filter(name => !checks[name]);
    if (!waiting.length) break;
    assert.ok(attempt < attempts, `Not public yet: ${waiting.join(', ')}`);
    await wait(15000);
  }
  // npm gives "latest" to the first version of a new package; after that a beta must never take it.
  assert.ok(state.tags.latest !== record.version || state.npmVersions.length === 1, 'The npm "latest" tag moved to a beta version');
  for (const file of record.files) {
    if (file.channel === 'maven' || file.channel === 'nuget') continue; // inspect() has just downloaded and compared these
    const bytes = file.channel === 'npm' ? await download(state.npm.url, 'registry.npmjs.org', options)
      : await download(state.pypi.urls[file.name], 'files.pythonhosted.org', options);
    assert.equal(sha256(bytes), file.sha256, `The public ${file.name} has other bytes`);
  }
  return { version: record.version, pythonVersion: record.pythonVersion, npmTags: state.tags, goModule: record.goModule,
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

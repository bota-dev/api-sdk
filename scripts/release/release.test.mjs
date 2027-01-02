import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { generateKeyPairSync, sign } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assemble, fileNames, goModuleSum, loadCandidate, sha256 } from './candidate.mjs';
import { createTag, loadPolicy, notesFor, planText, proposal, readApprovedPlan, register, requestApproval, requireExecution, resultText } from './approval.mjs';
import { goTagPrefix, repositoryId } from './github.mjs';
import { bundle, requireCredentials, signer, upload } from './maven.mjs';
import { describe, getJson, inspect, verifyPublished } from './registry.mjs';
import { readRelease } from './version.mjs';

const commit = 'a'.repeat(40), release = readRelease(), names = fileNames(release);
const body = value => new Response(JSON.stringify(value), { status: 200 });
const noWait = async () => {};
const javaNames = [names.jar, names.sources, names.javadoc, names.pom], goSum = 'h1:synthetic';

/** A NuGet package: a zip with one library, and with the signature that nuget.org adds when `signed`. */
function nupkg(content = 'library', signed = false) {
  const root = mkdtempSync(join(tmpdir(), 'bota-release-nupkg-'));
  writeFileSync(join(root, 'Bota.Api.dll'), content); writeFileSync(join(root, '[Content_Types].xml'), 'types');
  if (signed) writeFileSync(join(root, '.signature.p7s'), 'signature');
  execFileSync('zip', ['-q', '-r', 'package.zip', '.'], { cwd: root });
  return readFileSync(join(root, 'package.zip'));
}
const library = nupkg();

function qualified({ dirty = false, source = commit } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'bota-release-candidate-'));
  const typescript = join(root, 'typescript'), python = join(root, 'python'), java = join(root, 'java'), dotnet = join(root, 'dotnet');
  mkdirSync(typescript); mkdirSync(python); mkdirSync(java); mkdirSync(dotnet);
  writeFileSync(join(dotnet, names.nupkg), library);
  for (const name of javaNames) writeFileSync(join(java, name), name);
  writeFileSync(join(typescript, 'candidate.tgz'), 'tarball');
  writeFileSync(join(python, names.wheel), 'wheel');
  writeFileSync(join(python, names.sdist), 'sdist');
  const receipt = (directory, value) => writeFileSync(join(directory, 'qualification-receipt.json'), JSON.stringify({ source: { commit: source, dirty }, ...value }));
  receipt(typescript, { package: { name: '@bota.dev/api-sdk', version: release.npm }, tarball: { sha256: sha256('tarball') } });
  receipt(python, { package: { name: 'bota-api-sdk', version: release.python }, artifacts: { wheel_sha256: sha256('wheel'), sdist_sha256: sha256('sdist') } });
  receipt(java, { package: { name: 'dev.bota:bota-api-sdk', version: release.npm }, files: Object.fromEntries(javaNames.map(name => [name, sha256(name)])) });
  receipt(dotnet, { package: { name: 'Bota.Api', version: release.npm }, files: { [names.nupkg]: sha256(library) } });
  return { typescript, python, java, dotnet, output: join(root, 'candidate'), commit, goSum: () => goSum };
}
const candidate = options => { const paths = qualified(options); return { record: assemble(paths), paths }; };

/** Registries that hold the given files; `other` replaces the bytes. */
function registries(record, { npm = false, pypi = [], index = pypi, other = false, older = {}, latest = '0.0.0-stage', maven = [], nuget = false, nugetListed = nuget, sum = goSum } = {}) {
  const versions = Object.fromEntries((older.npm ?? []).map(version => [version, { dist: {} }]));
  versions['0.0.0-stage'] = { dist: {} };
  if (npm) versions[record.version] = { dist: { integrity: other ? 'sha512-other' : record.files[0].integrity, tarball: 'https://registry.npmjs.org/file.tgz' } };
  const urls = record.files.filter(file => pypi.includes(file.name)).map(file => ({ filename: file.name, url: `https://files.pythonhosted.org/${file.name}`, digests: { sha256: other ? 'other' : file.sha256 } }));
  const releases = Object.fromEntries((older.pypi ?? []).map(version => [version, [{}, {}]]));
  if (urls.length) releases[record.pythonVersion] = urls;
  const javaVersions = [...(older.maven ?? []), ...(maven.length ? [record.version] : [])];
  const contents = { 'file.tgz': 'tarball', [names.wheel]: 'wheel', [names.sdist]: 'sdist' };
  return async url => {
    const { hostname, pathname } = new URL(url);
    const last = pathname.split('/').at(-1);
    if (hostname === 'repo1.maven.org') {
      if (last === 'maven-metadata.xml') return javaVersions.length ? new Response(javaVersions.map(version => `<version>${version}</version>`).join('')) : new Response('', { status: 404 });
      return maven.includes(last) ? new Response(other ? 'other' : last) : new Response('', { status: 404 });
    }
    if (hostname === 'api.nuget.org') {
      if (last === 'index.json') return nugetListed || older.nuget ? body({ versions: [...(older.nuget ?? []), ...(nugetListed ? [record.version] : [])] }) : new Response('', { status: 404 });
      return nuget ? new Response(nupkg(other ? 'other' : 'library', true)) : new Response('', { status: 404 });
    }
    if (hostname === 'sum.golang.org') return sum ? new Response(`1\n${record.goModule.path} ${record.goModule.version} ${sum}\n`) : new Response('', { status: 410 });
    if (last in contents) return new Response(contents[last]);
    if (hostname === 'registry.npmjs.org') return body({ versions, 'dist-tags': { latest, ...(npm ? { beta: record.version } : {}) } });
    if (pathname === '/simple/bota-api-sdk/') return body({ files: index.map(filename => ({ filename })) });
    if (pathname === '/pypi/bota-api-sdk/json') return Object.keys(releases).length ? body({ releases }) : new Response('', { status: 404 });
    return urls.length ? body({ urls }) : new Response('', { status: 404 });
  };
}
/** The Go tags that GitHub holds. */
const goTags = (record, { go = false, older = {}, other = false } = {}) => async path => {
  assert.equal(path, `git/matching-refs/tags/${goTagPrefix}v?per_page=100`);
  return [...(older.go ?? []), ...(go ? [record.version] : [])].map(version => ({ ref: `refs/tags/${goTagPrefix}v${version}`, object: { type: 'commit', sha: other ? 'b'.repeat(40) : record.commit } }));
};
const look = (record, options) => inspect(record, { fetchImpl: registries(record, options), api: goTags(record, options), wait: noWait });

test('the candidate is exactly the qualified files, with the API contract on record', () => {
  const { record, paths } = candidate();
  const { digest } = loadCandidate(paths.output);
  assert.deepEqual(record.files.map(file => file.name), Object.values(names));
  const pin = JSON.parse(readFileSync(new URL('../../contract/pin.json', import.meta.url)));
  assert.deepEqual(Object.keys(record.apiContract), ['customer', 'reads', 'writes']);
  assert.equal(record.apiContract.customer.sha256, pin.sha256);
  assert.equal(record.apiContract.customer.commit, pin.source.commit);
  assert.match(record.apiContract.customer.version, /^\d+\.\d+\.\d+$/);
  assert.match(record.apiContract.reads.sha256, /^[0-9a-f]{64}$/);
  assert.match(record.apiContract.writes.version, /^\d+\.\d+\.\d+$/);
  assert.throws(() => loadCandidate(paths.output, 'b'.repeat(64)), /not the approved candidate/);
  loadCandidate(paths.output, digest);
  writeFileSync(join(paths.output, names.wheel), 'changed');
  assert.throws(() => loadCandidate(paths.output, digest), /changed/);
  writeFileSync(join(paths.output, names.wheel), 'wheel');
  writeFileSync(join(paths.output, 'extra'), '');
  assert.throws(() => loadCandidate(paths.output, digest), /other files/);
});

test('files from another commit, an unclean tree or other bytes are never assembled', () => {
  assert.throws(() => candidate({ dirty: true }), /clean commit/);
  assert.throws(() => candidate({ source: 'b'.repeat(40) }), /clean commit/);
  const paths = qualified();
  writeFileSync(join(paths.python, names.sdist), 'other');
  assert.throws(() => assemble(paths), /not the file that was qualified/);
});

test('a release publishes only what is missing, and stops on other bytes', async () => {
  const { record } = candidate();
  const empty = await look(record);
  assert.deepEqual([empty.conflicts, empty.npm.held, empty.pypi.missing], [[], false, [names.wheel, names.sdist]]);
  const partial = await look(record, { npm: true, pypi: [names.wheel] });
  assert.deepEqual([partial.conflicts, partial.npm.held, partial.pypi.missing], [[], true, [names.sdist]]);
  assert.match(describe(record, partial).join('\n'), /npm .*left alone\nPyPI .*to publish/);
  assert.deepEqual([partial.maven.held, partial.go.held], [false, false]);
  // NuGet adds a signature to the package, which is not another package.
  const rest = await look(record, { maven: [names.pom], nuget: true, go: true });
  assert.deepEqual([rest.conflicts, rest.maven, rest.nuget, rest.go], [[], { held: true, complete: false }, { held: true, complete: true }, { held: true }]);
  assert.match(describe(record, rest).join('\n'), /npm .*to publish.*\nPyPI .*to publish.*\nMaven Central dev\.bota:bota-api-sdk:.*left alone\nNuGet Bota\.Api .*left alone\nGo github\.com\/bota-dev\/api-sdk\/packages\/go@v.*left alone/);
  const conflict = await look(record, { npm: true, pypi: [names.wheel], maven: [names.jar], nuget: true, go: true, other: true });
  assert.equal(conflict.conflicts.length, 5);
});

test('an older version that one registry lacks must be finished first, and a newer one blocks', async () => {
  const { record } = candidate();
  record.version = '5.0.0-beta.3'; record.pythonVersion = '5.0.0b3';
  const everywhere = { npm: ['5.0.0-beta.2'], pypi: ['5.0.0b2'], maven: ['5.0.0-beta.2'], nuget: ['5.0.0-beta.2'], go: ['5.0.0-beta.2'] };
  assert.deepEqual((await look(record, { older: everywhere })).conflicts, []);
  for (const place of Object.keys(everywhere)) assert.match((await look(record, { older: { ...everywhere, [place]: [] } })).conflicts[0], /only partly released/, place);
  // Java, .NET and Go did not exist in the first four betas.
  assert.deepEqual((await look(record, { older: { npm: ['0.1.0-beta.3'], pypi: ['0.1.0b3'] } })).conflicts, []);
  assert.match((await look(record, { older: { npm: ['5.0.0-beta.2'] } })).conflicts[0], /only partly released/);
  assert.match((await look(record, { older: { pypi: ['5.0.0b2'] } })).conflicts[0], /only partly released/);
  assert.match((await look(record, { older: { npm: ['5.0.0-beta.4'], pypi: ['5.0.0b4'] } })).conflicts[0], /already public and newer/);
});

test('the Go checksum is the one that Go computes', () => {
  // A repository with one known module. Go wrote this sum for it.
  const root = mkdtempSync(join(tmpdir(), 'bota-release-go-'));
  mkdirSync(join(root, 'packages/go/inner'), { recursive: true });
  writeFileSync(join(root, 'packages/go/go.mod'), 'module github.com/bota-dev/api-sdk/packages/go\n\ngo 1.26.0\n');
  writeFileSync(join(root, 'packages/go/inner/a.go'), 'package inner\n');
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: root, encoding: 'utf8' }).trim();
  git('init', '-q'); git('add', '.'); git('commit', '-q', '-m', 'x');
  assert.equal(goModuleSum('1.0.0-beta.1', git('rev-parse', 'HEAD'), root), 'h1:wO8y7ZjOWGdyKkLQGLIbjzR5ZuouSaS9bz32vC6MzAw=');
});

test('an unavailable registry is retried and never read as empty', async () => {
  let calls = 0;
  await assert.rejects(getJson('https://pypi.org/x', { fetchImpl: async () => { calls++; return new Response('', { status: 503 }); }, wait: noWait }), /did not answer/);
  assert.equal(calls, 4);
  assert.equal(await getJson('https://pypi.org/x', { fetchImpl: async () => new Response('', { status: 404 }) }), null);
});

test('read-back waits for both registries, compares bytes and protects the latest tag', async () => {
  const { record } = candidate();
  const everything = { npm: true, pypi: [names.wheel, names.sdist], maven: javaNames, nuget: true, go: true };
  const check = options => verifyPublished(record, { fetchImpl: registries(record, options), api: goTags(record, options), wait: noWait, attempts: 2 });
  assert.equal((await check(everything)).files.length, 8);
  await assert.rejects(check({ ...everything, nugetListed: false }), /Not public yet: NuGet$/);
  await assert.rejects(check({ ...everything, maven: [names.jar] }), /Not public yet: Maven Central$/);
  await assert.rejects(check({ ...everything, go: false }), /Not public yet: Go$/);
  await assert.rejects(check({ ...everything, sum: null }), /Not public yet: Go$/);
  await assert.rejects(check({ ...everything, sum: 'h1:other' }), /Go has another source/);
  await assert.rejects(check({ npm: true }), /Not public yet: PyPI/);
  await assert.rejects(check({ ...everything, index: [names.wheel] }), /Not public yet: PyPI index for pip$/);
  let looks = 0;
  const late = [registries(record, { ...everything, index: [] }), registries(record, everything)];
  await verifyPublished(record, { attempts: 2, wait: noWait, api: goTags(record, everything), fetchImpl: url => late[String(url).includes('/simple/') ? looks++ : 1](url) });
  assert.equal(looks, 2);
  await assert.rejects(check({ ...everything, latest: record.version }), /"latest" tag moved/);
  const served = registries(record, everything);
  await assert.rejects(verifyPublished(record, { wait: noWait, api: goTags(record, everything), fetchImpl: async url => String(url).endsWith('file.tgz') ? new Response('other') : served(url) }), /other bytes/);
});

const policy = { ...loadPolicy(), enabled: true };
const push = { GITHUB_EVENT_NAME: 'push', GITHUB_REF: 'refs/heads/main', GITHUB_SHA: commit, GITHUB_RUN_ID: '77' };
const untagged = async () => null;

test('only a push of a proposed, untagged version with approval enabled asks for approval', async () => {
  const dated = { npm: release.npm, date: '2030-01-31' };
  assert.deepEqual(await proposal(dated, policy, push, untagged), { qualify: true, register: true });
  assert.equal((await proposal(dated, { ...policy, enabled: false }, push, untagged)).qualify, false);
  assert.equal((await proposal({ ...dated, date: null }, policy, push, untagged)).qualify, false);
  assert.equal((await proposal(dated, policy, push, async () => ({ object: { type: 'commit', sha: commit } }))).qualify, false);
  assert.deepEqual(await proposal(dated, policy, { ...push, GITHUB_EVENT_NAME: 'workflow_dispatch' }, untagged), { qualify: true, register: false });
  assert.equal((await proposal(dated, policy, { ...push, GITHUB_REF: 'refs/heads/other' }, untagged)).qualify, false);
});

test('a candidate is registered once, and a rerun completes it', async () => {
  const deployments = [], statuses = [], plan = { sha256: 'c'.repeat(64), text: 'plan' };
  const api = async (path, value) => {
    if (path.endsWith('/statuses')) return value ? statuses.push(value) : statuses;
    if (!value) return deployments;
    deployments.push({ ...value, id: 5, sha: value.ref });
    return deployments[0];
  };
  assert.equal(await register(plan, push, api), 5);
  assert.equal(await register(plan, push, api), 5);
  assert.deepEqual([deployments.length, statuses.length, deployments[0].payload], [1, 1, { runId: '77', plan }]);
  await assert.rejects(register({ ...plan, sha256: 'd'.repeat(64) }, push, api), /other files/);
  await assert.rejects(register(plan, { ...push, GITHUB_EVENT_NAME: 'workflow_dispatch' }, api), /Only a push/);
});

const inputs = { approval_id: 'approval-1', candidate_id: `api-sdk-prod:${repositoryId}:77:1`, generation: '4', release_sha: commit };
const run = { GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_REF: 'refs/heads/main', GITHUB_REPOSITORY_ID: repositoryId, GITHUB_ACTOR_ID: policy.actorId,
  GITHUB_WORKFLOW_REF: 'bota-dev/api-sdk/.github/workflows/publish.yml@refs/heads/main', GITHUB_ACTOR: 'app', GITHUB_TRIGGERING_ACTOR: 'app',
  GITHUB_RUN_ATTEMPT: '1', GITHUB_RUN_ID: '88', ACTIONS_ID_TOKEN_REQUEST_URL: 'https://token.example/?a=1', ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'synthetic' };

test('publishing is off in this repository until an owner enables it', () => {
  assert.throws(() => requireExecution({ ...policy, enabled: false }, run, inputs), /not enabled/);
});

test('only the release service, on main and in a first attempt, can publish', () => {
  assert.equal(requireExecution(policy, run, inputs).generation, 4);
  for (const change of [{ GITHUB_ACTOR_ID: '1' }, { GITHUB_REF: 'refs/heads/x' }, { GITHUB_RUN_ATTEMPT: '2' }, { GITHUB_TRIGGERING_ACTOR: 'person' }, { GITHUB_EVENT_NAME: 'push' }]) {
    assert.throws(() => requireExecution(policy, { ...run, ...change }, inputs), /Only the release service/);
  }
  assert.throws(() => requireExecution(policy, run, { ...inputs, release_sha: 'main' }), /Invalid release binding/);
});

test('the approved plan must come from the successful main run that registered it', async () => {
  const expected = requireExecution(policy, run, inputs);
  const good = { id: 77, run_attempt: 1, path: '.github/workflows/release.yml', event: 'push', head_branch: 'main', head_sha: commit, status: 'completed',
    conclusion: 'success', repository: { id: Number(repositoryId) }, head_repository: { id: Number(repositoryId) } };
  const deployment = { sha: commit, environment: 'prod', task: 'production-release', creator: { login: 'github-actions[bot]' }, payload: { runId: '77', plan: { sha256: 'c'.repeat(64) } } };
  const api = ({ change = {}, marker = deployment, status = 'ahead' } = {}) => async path => path.startsWith('actions/') ? { ...good, ...change } : path.startsWith('compare/') ? { status } : [marker];
  assert.deepEqual(await readApprovedPlan(expected, api()), { runId: '77', sha256: 'c'.repeat(64) });
  await assert.rejects(readApprovedPlan(expected, api({ change: { conclusion: 'failure' } })), /does not qualify/);
  await assert.rejects(readApprovedPlan(expected, api({ change: { event: 'workflow_dispatch' } })), /does not qualify/);
  await assert.rejects(readApprovedPlan(expected, api({ marker: { ...deployment, creator: { login: 'person' } } })), /does not belong/);
  await assert.rejects(readApprovedPlan(expected, api({ status: 'diverged' })), /no longer on main/);
});

test('publishing needs a fresh receipt, signed for exactly this run', async () => {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const signed = { ...policy, publicKey: { id: 'key', pem: publicKey.export({ type: 'spki', format: 'pem' }) } };
  const expected = requireExecution(policy, run, inputs);
  const receipt = change => {
    const part = value => Buffer.from(JSON.stringify(value)).toString('base64url');
    const text = `${part({ alg: 'RS256', kid: 'key' })}.${part({ iss: 'bota-slack-release-control', aud: 'bota-production-executor', iat: 1000, exp: 1200, ...expected, ...change })}`;
    return `${text}.${sign('RSA-SHA256', Buffer.from(text), privateKey).toString('base64url')}`;
  };
  const ask = (mode, answers) => requestApproval(mode, signed, expected, run, { now: () => 1100, wait: noWait,
    fetchImpl: async url => new URL(url).hostname === 'token.example' ? body({ value: 'identity' }) : answers.shift() });
  await ask('claim', [body({ receipt: receipt() })]);
  await ask('refresh', [new Response('', { status: 503 }), body({ receipt: receipt() })]);
  await assert.rejects(ask('claim', [new Response('', { status: 403 }), body({ receipt: receipt() })]), /did not confirm/);
  await assert.rejects(ask('claim', [body({ receipt: receipt({ sha: 'b'.repeat(40) }) })]), /another release/);
  await assert.rejects(ask('claim', [body({ receipt: receipt({ exp: 1050 }) })]), /expired/);
  await assert.rejects(ask('claim', [body({ receipt: `${receipt().slice(0, -8)}AAAAAAAA` })]), /signature/);
});

test('the tag is made once at the released commit and never moved', async () => {
  const written = [];
  const api = sha => async (path, value) => value ? written.push(value) : sha && { object: { type: 'commit', sha } };
  await createTag({ version: '1.0.0-beta.1', commit }, api(null));
  assert.deepEqual(written, [{ ref: 'refs/tags/v1.0.0-beta.1', sha: commit }]);
  await createTag({ version: '1.0.0-beta.1', commit }, api(null), goTagPrefix);
  assert.equal(written.pop().ref, 'refs/tags/packages/go/v1.0.0-beta.1');
  await createTag({ version: '1.0.0-beta.1', commit }, api(commit));
  assert.equal(written.length, 1);
  await assert.rejects(createTag({ version: '1.0.0-beta.1', commit }, api('b'.repeat(40))), /another commit/);
});

test('the result names what is public and what remains', async () => {
  const { record } = candidate();
  const text = resultText(record, await look(record, { npm: true }), { npm: 'success', PyPI: 'failure' });
  assert.match(text, /Holds this version: npm\n- Remains: PyPI, Maven Central, NuGet, Go\n- Not finished: PyPI failure\. Approve the same release card again/);
  assert.match(notesFor(record, '- A change.'), new RegExp(`npm install --save-exact @bota\\.dev/api-sdk@${release.npm.replaceAll('.', '\\.')}`));
  assert.ok(notesFor(record, '- A change.').includes(`go get ${record.goModule.path}@v${release.npm}\n`));
  assert.ok(notesFor(record, '- A change.').includes(`dotnet add package Bota.Api --version ${release.npm}\n`));
  // The notes name the description of the grouped methods and the two of the first beta.
  for (const { sha256: digest } of Object.values(record.apiContract)) assert.ok(notesFor(record, '- A change.').includes(`\`${digest}\``));
  if (release.date) assert.ok(planText(record, await look(record)).length <= 2400);
});

test('the Java files are signed with a key that leaves nothing behind, and uploaded once', async () => {
  const home = mkdtempSync(join(tmpdir(), 'bota-gpg-'));
  const gpg = (...args) => execFileSync('gpg', ['--homedir', home, '--batch', '--pinentry-mode', 'loopback', '--passphrase', 'synthetic', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  gpg('--quick-generate-key', 'Synthetic <test@example.com>', 'rsa2048', 'sign', '1d');
  const { sign: signFile, close } = signer(gpg('--armor', '--export-secret-keys'), 'synthetic');
  const { record, paths } = candidate();
  const archive = bundle(paths.output, record, signFile);
  close();
  const folder = `dev/bota/bota-api-sdk/${release.npm}/`;
  const entries = execFileSync('unzip', ['-Z1', archive], { encoding: 'utf8' }).split('\n').filter(name => name && !name.endsWith('/'));
  assert.deepEqual(entries.sort(), javaNames.flatMap(name => ['', '.asc', '.md5', '.sha1', '.sha256', '.sha512'].map(end => folder + name + end)).sort());
  const wrong = signer(gpg('--armor', '--export-secret-keys'), 'wrong');
  assert.throws(() => wrong.sign(join(paths.output, names.jar)), /detach-sign failed/);
  wrong.close();
  const calls = [], id = '00000000-0000-4000-8000-000000000000', env = { MAVEN_CENTRAL_USERNAME: 'name', MAVEN_CENTRAL_PASSWORD: 'password' };
  const central = (...states) => ({ wait: noWait, attempts: 3, fetchImpl: async (url, { headers }) => {
    calls.push(new URL(url).pathname.split('/').at(-1));
    assert.equal(headers.authorization, `Bearer ${Buffer.from('name:password').toString('base64')}`);
    return url.includes('/upload?') ? new Response(id) : body({ deploymentState: states.shift(), errors: { file: ['bad'] } });
  } });
  assert.equal(await upload(archive, release.npm, env, central('VALIDATING', 'PUBLISHED')), id);
  assert.deepEqual(calls, ['upload', 'status', 'status']);
  await assert.rejects(upload(archive, release.npm, env, central('FAILED')), /rejected deployment .*bad/);
  await assert.rejects(upload(archive, release.npm, env, central('PENDING', 'PENDING', 'PUBLISHING')), /has not finished.*PUBLISHING/);
  await assert.rejects(upload(archive, release.npm, env, { wait: noWait, fetchImpl: async () => new Response('', { status: 401 }) }), /refused the upload \(HTTP 401\)/);
  assert.throws(() => requireCredentials(env), /lacks SIGNING_IN_MEMORY_KEY, SIGNING_IN_MEMORY_KEY_PASSWORD; nothing was published/);
});

test('no workflow can publish outside the approved job, and only the Maven Central steps name a secret', () => {
  const read = name => readFileSync(new URL(`../../.github/workflows/${name}.yml`, import.meta.url), 'utf8');
  const publish = read('publish');
  // The first job and the claim have the guard; every other job needs the claim.
  assert.equal(publish.match(/ {4}if: github\.actor_id == '338247839' && github\.ref == 'refs\/heads\/main' && github\.run_attempt == '1'\n/g).length, 2);
  assert.equal(publish.match(/^ {4}needs: (?:credentials|claim|\[claim, .*\])$/gm).length, 8);
  assert.match(publish, /^run-name: Production approval \$\{\{ inputs\.approval_id \}\}$/m);
  assert.equal(publish.match(/name: release\n\s+deployment: false/g).length, 5);
  for (const name of ['release', 'release-rehearsal', 'pr-gate', 'ci', 'python', 'go', 'java', 'dotnet']) {
    assert.doesNotMatch(read(name), /id-token: write|gh-action-pypi-publish|NuGet\/login|nuget push|publish (?!.*--dry-run)[^\n]*--tag/, name);
  }
  for (const name of ['publish', 'release', 'release-rehearsal', 'java', 'go', 'dotnet']) assert.doesNotMatch(read(name), /NODE_AUTH_TOKEN|NPM_TOKEN|TWINE_|password:/, name);
  for (const name of ['release', 'release-rehearsal', 'java', 'go', 'dotnet']) assert.doesNotMatch(read(name), /secrets\./, name);
  const named = ['MAVEN_CENTRAL_USERNAME', 'MAVEN_CENTRAL_PASSWORD', 'SIGNING_IN_MEMORY_KEY', 'SIGNING_IN_MEMORY_KEY_PASSWORD'];
  assert.deepEqual([...publish.matchAll(/secrets\.(\w+)/g)].map(match => match[1]), [...named, ...named]);
});

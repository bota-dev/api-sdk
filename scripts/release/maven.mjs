// Signs the approved Java files and publishes them on Maven Central, which takes no short-lived GitHub identity.
//   node scripts/release/maven.mjs credentials         fail if the release environment lacks one of the four secrets
//   node scripts/release/maven.mjs publish CANDIDATE   sign, upload, and wait until Central says it is published
/* global Blob, FormData */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { loadCandidate, mavenArtifact, mavenGroup } from './candidate.mjs';

const secrets = ['MAVEN_CENTRAL_USERNAME', 'MAVEN_CENTRAL_PASSWORD', 'SIGNING_IN_MEMORY_KEY', 'SIGNING_IN_MEMORY_KEY_PASSWORD'];
const portal = 'https://central.sonatype.com/api/v1/publisher';

export function requireCredentials(env = process.env) {
  const missing = secrets.filter(name => !env[name]);
  assert.deepEqual(missing, [], `The release environment lacks ${missing.join(', ')}; nothing was published`);
}

/** Signs in a keyring that is deleted afterwards, and checks each signature before it is used. */
export function signer(key, password) {
  const home = mkdtempSync(join(tmpdir(), 'bota-sign-')); // mkdtemp makes it private to this user
  const gpg = (args, input) => {
    const { status, stdout } = spawnSync('gpg', ['--homedir', home, '--batch', '--no-tty', ...args], { input, timeout: 60000, stdio: ['pipe', 'pipe', 'ignore'] });
    assert.equal(status, 0, `gpg ${args.find(arg => /^--(?:import|detach-sign|verify)$/.test(arg))} failed`);
    return stdout;
  };
  const close = () => {
    spawnSync('gpgconf', ['--homedir', home, '--kill', 'gpg-agent'], { stdio: 'ignore' });
    rmSync(home, { recursive: true, force: true });
  };
  try { gpg(['--import'], key); } catch (error) { close(); throw error; }
  return { close, sign(path) {
    const signature = gpg(['--pinentry-mode', 'loopback', '--passphrase-fd', '0', '--armor', '--output', '-', '--detach-sign', path], `${password}\n`);
    writeFileSync(join(home, 'signature.asc'), signature);
    gpg(['--verify', join(home, 'signature.asc'), path]);
    return signature;
  } };
}

/** The upload: every file with its signature and checksums, in the folders of a Maven repository. */
export function bundle(candidate, record, sign) {
  const root = mkdtempSync(join(tmpdir(), 'bota-central-'));
  const folder = `${mavenGroup.replaceAll('.', '/')}/${mavenArtifact}/${record.version}`;
  mkdirSync(join(root, folder), { recursive: true });
  for (const { name } of record.files.filter(file => file.channel === 'maven')) {
    const bytes = readFileSync(join(candidate, name)), path = join(root, folder, name);
    writeFileSync(path, bytes);
    writeFileSync(`${path}.asc`, sign(path));
    for (const algorithm of ['md5', 'sha1', 'sha256', 'sha512']) writeFileSync(`${path}.${algorithm}`, createHash(algorithm).update(bytes).digest('hex'));
  }
  execFileSync('zip', ['-q', '-r', '-X', 'bundle.zip', 'dev'], { cwd: root });
  return join(root, 'bundle.zip');
}

/** One upload, never repeated here: after an unclear answer, a second one could only collide with the first. */
export async function upload(path, version, env = process.env, { fetchImpl = fetch, wait = sleep, attempts = 120 } = {}) {
  const authorization = `Bearer ${Buffer.from(`${env.MAVEN_CENTRAL_USERNAME}:${env.MAVEN_CENTRAL_PASSWORD}`).toString('base64')}`;
  const call = (target, init = {}) => fetchImpl(`${portal}/${target}`, { method: 'POST', headers: { authorization }, redirect: 'error', signal: AbortSignal.timeout(120000), ...init });
  const body = new FormData();
  body.set('bundle', new Blob([readFileSync(path)]), 'bundle.zip');
  const response = await call(`upload?name=${mavenArtifact}-${version}&publishingType=AUTOMATIC`, { body });
  assert.ok(response.ok, `Maven Central refused the upload (HTTP ${response.status})`);
  const id = (await response.text()).trim();
  assert.match(id, /^[0-9a-f-]{36}$/i, 'Maven Central gave no deployment ID');
  let state;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const answer = await call(`status?id=${id}`).catch(() => null);
    if (answer?.ok) {
      const status = await answer.json();
      state = status.deploymentState;
      if (state === 'PUBLISHED') return id;
      assert.notEqual(state, 'FAILED', `Maven Central rejected deployment ${id}: ${JSON.stringify(status.errors ?? {}).slice(0, 2000)}`);
    }
    await wait(10000);
  }
  throw new Error(`Maven Central has not finished deployment ${id} (${state ?? 'no answer'}). Wait until the version is public, then approve the same card again`);
}

async function main([command, candidate], env = process.env) {
  assert.ok(command === 'credentials' || (command === 'publish' && candidate), 'Usage: maven.mjs credentials | publish CANDIDATE');
  requireCredentials(env);
  if (command === 'credentials') return console.log('Every secret for Maven Central is set.');
  const { record } = loadCandidate(candidate);
  const { sign, close } = signer(env.SIGNING_IN_MEMORY_KEY, env.SIGNING_IN_MEMORY_KEY_PASSWORD);
  let path;
  try { path = bundle(candidate, record, sign); } finally { close(); }
  console.log(`Maven Central published deployment ${await upload(path, record.version, env)}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}

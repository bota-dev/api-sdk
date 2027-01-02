// Production approval: a person approves one candidate on its Slack release card, and only that candidate is published.
// release.yml registers the candidate; publish.yml claims the signed approval before anything is written.
import assert from 'node:assert/strict';
import { verify as verifySignature } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { loadCandidate, mavenArtifact, mavenGroup, npmPackage, nugetPackage, pypiPackage } from './candidate.mjs';
import { github, goTagPrefix, repository, repositoryId, taggedCommit } from './github.mjs';
import { describe, inspect } from './registry.mjs';
import { checkVersion, releaseNotes } from './version.mjs';

const qualifier = '.github/workflows/release.yml', executor = '.github/workflows/publish.yml';
const marker = { environment: 'prod', task: 'production-release' };
const planLimit = 2400; // The card shows the plan in one Slack block, which holds 3,000 characters.
const boundFields = ['repositoryId', 'unit', 'sha', 'target', 'candidateId', 'generation', 'approvalId', 'runId', 'runAttempt'];

export const loadPolicy = () => JSON.parse(readFileSync(new URL('../../config/production-approval.json', import.meta.url), 'utf8'));

/** Whether this run builds a candidate, and whether that candidate may ask for approval. A run by hand never may. */
export async function proposal(release, policy, env, api = github) {
  if (env.GITHUB_REF !== 'refs/heads/main') return { qualify: false, register: false };
  if (env.GITHUB_EVENT_NAME === 'workflow_dispatch') return { qualify: true, register: false };
  const register = env.GITHUB_EVENT_NAME === 'push' && policy.enabled === true && release.date !== null && await taggedCommit(release.npm, api) === null;
  return { qualify: register, register };
}

export function planText(record, state) {
  const text = [`Bota API SDK ${record.version}`, ...describe(record, state).map(line => `• ${line}`), '', releaseNotes(record.version, record.date)].join('\n');
  return text.length <= planLimit ? text : `${text.slice(0, planLimit - 40)}…\n(see CHANGELOG.md for the rest)`;
}

const markersFor = async (sha, api) => (await api(`deployments?sha=${sha}&environment=${marker.environment}&task=${marker.task}&per_page=100`))
  .filter(d => d.sha === sha && d.environment === marker.environment && d.task === marker.task && d.payload?.plan);

/** Leaves the pending deployment that makes this commit a candidate. A rerun completes an unfinished one and never adds a second. */
export async function register(plan, env, api = github) {
  assert.ok(env.GITHUB_EVENT_NAME === 'push' && env.GITHUB_REF === 'refs/heads/main', 'Only a push to main makes a candidate');
  const [existing] = await markersFor(env.GITHUB_SHA, api);
  if (existing) {
    assert.equal(existing.payload.plan.sha256, plan.sha256, 'This commit already has a candidate with other files');
    if ((await api(`deployments/${existing.id}/statuses`)).length) return existing.id;
  }
  const { id } = existing ?? await api('deployments', { ...marker, ref: env.GITHUB_SHA, auto_merge: false, required_contexts: [], production_environment: true,
    description: 'Qualified packages; waiting for production approval', payload: { runId: env.GITHUB_RUN_ID, plan } });
  await api(`deployments/${id}/statuses`, { state: 'pending', auto_inactive: false });
  return id;
}

/** Binds the run to the release service's App, main and one attempt, before anything else is read. */
export function requireExecution(policy, env, inputs) {
  assert.equal(policy.enabled, true, 'Release approval is not enabled');
  assert.ok(policy.repository === repository && policy.repositoryId === repositoryId && policy.unit === 'api-sdk-prod', 'Wrong approval policy');
  assert.ok(env.GITHUB_EVENT_NAME === 'workflow_dispatch' && env.GITHUB_REF === 'refs/heads/main' && env.GITHUB_REPOSITORY_ID === repositoryId &&
    env.GITHUB_WORKFLOW_REF === `${repository}/${executor}@refs/heads/main` && env.GITHUB_ACTOR_ID === policy.actorId &&
    env.GITHUB_TRIGGERING_ACTOR === env.GITHUB_ACTOR && env.GITHUB_RUN_ATTEMPT === '1' && /^\d+$/.test(env.GITHUB_RUN_ID), 'Only the release service may start this run');
  assert.ok(/^[0-9a-f]{40}$/.test(inputs.release_sha) && /^[1-9]\d{0,14}$/.test(inputs.generation) &&
    /^[a-zA-Z0-9-]{1,128}$/.test(inputs.approval_id) && typeof inputs.candidate_id === 'string', 'Invalid release binding');
  return { repositoryId, unit: policy.unit, sha: inputs.release_sha, target: 'prod', candidateId: inputs.candidate_id,
    generation: Number(inputs.generation), approvalId: inputs.approval_id, runId: env.GITHUB_RUN_ID, runAttempt: 1 };
}

/** Re-reads from GitHub the qualification run and the plan the approver saw. */
export async function readApprovedPlan({ sha, candidateId, unit }, api = github) {
  const match = new RegExp(`^${unit}:${repositoryId}:([1-9]\\d*):([1-9]\\d*)$`).exec(candidateId);
  assert.ok(match, 'Invalid candidate');
  const run = await api(`actions/runs/${match[1]}/attempts/${match[2]}`);
  assert.ok(run && String(run.id) === match[1] && run.run_attempt === Number(match[2]) && run.path === qualifier && run.event === 'push' &&
    run.head_branch === 'main' && run.head_sha === sha && run.status === 'completed' && run.conclusion === 'success' &&
    String(run.repository?.id) === repositoryId && String(run.head_repository?.id) === repositoryId, 'The run does not qualify this commit');
  const markers = await markersFor(sha, api);
  assert.equal(markers.length, 1, 'Expected one candidate for this commit');
  const [{ creator, payload }] = markers;
  assert.ok(creator?.login === 'github-actions[bot]' && payload.runId === match[1] && /^[0-9a-f]{64}$/.test(payload.plan.sha256), 'The plan does not belong to this candidate');
  const comparison = await api(`compare/${sha}...main`);
  assert.ok(['ahead', 'identical'].includes(comparison?.status), 'The approved commit is no longer on main');
  return { runId: match[1], sha256: payload.plan.sha256 };
}

export function verifyReceipt(receipt, policy, expected, now) {
  assert.ok(typeof receipt === 'string' && receipt.length < 16384 && /^[\w-]+\.[\w-]+\.[\w-]+$/.test(receipt), 'Missing signed receipt');
  const [header, payload, signature] = receipt.split('.');
  const decode = part => JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
  const head = decode(header);
  assert.ok(head.alg === 'RS256' && head.kid === policy.publicKey.id, 'Wrong receipt key');
  assert.ok(verifySignature('RSA-SHA256', Buffer.from(`${header}.${payload}`), policy.publicKey.pem, Buffer.from(signature, 'base64url')), 'Invalid receipt signature');
  const claims = decode(payload);
  assert.ok(claims.iss === 'bota-slack-release-control' && claims.aud === 'bota-production-executor' && Number.isSafeInteger(claims.iat) &&
    claims.iat <= now + 30 && Number.isSafeInteger(claims.exp) && claims.exp > now && claims.exp - claims.iat <= 300, 'Receipt expired');
  assert.ok(boundFields.every(name => claims[name] === expected[name]), 'Receipt belongs to another release');
}

/** `claim` starts the approved release once. `refresh` only confirms that this same run still holds it, so it may be repeated. */
export async function requestApproval(mode, policy, expected, env = process.env, { fetchImpl = fetch, wait = sleep, now = () => Math.floor(Date.now() / 1000) } = {}) {
  const url = new URL(env.ACTIONS_ID_TOKEN_REQUEST_URL);
  url.searchParams.set('audience', 'bota-slack-release-control');
  const identity = await fetchImpl(url, { headers: { authorization: `Bearer ${env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` }, redirect: 'error', signal: AbortSignal.timeout(10000) });
  assert.ok(identity.ok, 'GitHub gave this job no identity');
  const { value } = await identity.json();
  const { unit, sha, target, candidateId, generation, approvalId } = expected;
  for (let attempt = 1; ; attempt++) {
    const response = await fetchImpl(new URL(`/executions/${mode}`, policy.endpoint), { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000),
      headers: { authorization: `Bearer ${value}`, 'content-type': 'application/json' }, body: JSON.stringify({ unit, sha, target, candidateId, generation, approvalId }) });
    if (response.ok) return verifyReceipt((await response.json()).receipt, policy, expected, now());
    assert.ok(mode === 'refresh' && attempt < 3, `The release service did not confirm the approval (HTTP ${response.status})`);
    await wait(2000 * attempt);
  }
}

/** A release tag is made here, after approval, and never moved. With the prefix it publishes the Go client. */
export async function createTag(record, api = github, prefix = '') {
  const existing = await taggedCommit(record.version, api, prefix);
  assert.ok(existing === null || existing === record.commit, `${prefix}v${record.version} belongs to another commit`);
  if (existing === null) await api('git/refs', { ref: `refs/tags/${prefix}v${record.version}`, sha: record.commit });
}

export function notesFor(record, notes) {
  const { customer, reads, writes } = record.apiContract;
  return [notes, '', 'This is a beta. Install the exact version:', '', '```sh', `npm install --save-exact ${npmPackage}@${record.version}`,
    `python -m pip install ${pypiPackage}==${record.pythonVersion}`, `go get ${record.goModule.path}@${record.goModule.version}`,
    `dotnet add package ${nugetPackage} --version ${record.version}`, '```', '',
    `For Java, add \`${mavenGroup}:${mavenArtifact}:${record.version}\` from Maven Central.`, '',
    `Customer API description ${customer.version}: SHA-256 \`${customer.sha256}\`.`, '',
    `Public API description ${reads.version} for the method names of the first beta: reads SHA-256 \`${reads.sha256}\`, writes SHA-256 \`${writes.sha256}\`.`, ''].join('\n');
}

export function resultText(record, state, results) {
  const channels = [['npm', state.npm.held], ['PyPI', state.pypi.held], ['Maven Central', state.maven.held], ['NuGet', state.nuget.held], ['Go', state.go.held]];
  const names = held => channels.filter(channel => channel[1] === held).map(([name]) => name).join(', ') || 'none';
  const failed = Object.entries(results).filter(([, result]) => result !== 'success').map(([name, result]) => `${name} ${result}`);
  return [`Bota API SDK ${record.version}`, `- Holds this version: ${names(true)}`, `- Remains: ${names(false)}`,
    ...(failed.length ? [`- Not finished: ${failed.join(', ')}. Approve the same release card again to finish this version; what is already public stays as it is.`] : ['- Finished.'])].join('\n');
}

async function main([command, directory], env = process.env) {
  const output = values => appendFileSync(env.GITHUB_OUTPUT, Object.entries(values).map(([name, value]) => `${name}=${value}\n`).join(''));
  const say = text => { console.log(text); if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${text}\n\n`); };
  const policy = loadPolicy();
  if (command === 'proposal') {
    const result = await proposal(checkVersion(), policy, env);
    say(result.register ? 'Building a release candidate.' : result.qualify ? 'Dry run only: nothing is registered or published.' : 'No release is proposed, or approval is not enabled yet.');
    return output(result);
  }
  if (command === 'register') {
    assert.equal(policy.enabled, true);
    const { record, digest } = loadCandidate(directory);
    const id = await register({ sha256: digest, text: planText(record, await inspect(record)) }, env);
    return say(`Registered ${record.version} from ${record.commit} for approval (deployment ${id}).`);
  }
  const expected = requireExecution(policy, env, JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')).inputs);
  if (command === 'candidate') {
    const plan = await readApprovedPlan(expected);
    return output({ run_id: plan.runId, record_sha256: plan.sha256 });
  }
  const { record } = loadCandidate(directory, env.RECORD_SHA256);
  assert.equal(record.commit, expected.sha, 'The candidate belongs to another commit');
  if (command === 'claim') {
    const state = await inspect(record);
    assert.deepEqual(state.conflicts, [], 'This version cannot be released');
    await requestApproval('claim', policy, expected);
    const { id } = await github('deployments', { ...marker, ref: record.commit, auto_merge: false, required_contexts: [], production_environment: true,
      description: 'Approved production release', payload: { candidateId: expected.candidateId, approvalId: expected.approvalId } });
    output({ deployment_id: id, version: record.version });
    await github(`deployments/${id}/statuses`, { state: 'in_progress', auto_inactive: false });
    await createTag(record);
    return say(describe(record, state).map(line => `- ${line}`).join('\n'));
  }
  if (command === 'refresh' || command === 'go') {
    // Read the registries again at the moment of the write, so a file that is already public is never sent twice.
    const state = await inspect(record);
    assert.deepEqual(state.conflicts, [], 'This version cannot be released');
    await requestApproval('refresh', policy, expected);
    if (command === 'go') return createTag(record, github, goTagPrefix);
    return output({ npm: !state.npm.held, pypi: state.pypi.missing.join(' '), maven: !state.maven.held, nuget: !state.nuget.held });
  }
  if (command === 'notes') return writeFileSync(env.NOTES_FILE, notesFor(record, releaseNotes(record.version, record.date)));
  assert.equal(command, 'finish', 'Unknown command');
  const results = JSON.parse(env.RESULTS);
  const success = Object.values(results).every(result => result === 'success');
  await github(`deployments/${env.DEPLOYMENT_ID}/statuses`, { state: success ? 'success' : 'failure', auto_inactive: false });
  say(resultText(record, await inspect(record), results));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}

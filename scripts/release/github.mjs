// The few GitHub API calls a release makes, with the job's own token.
import assert from 'node:assert/strict';

export const repository = 'bota-dev/api-sdk', repositoryId = '1427250503';

export async function github(path, body = undefined, { env = process.env, fetchImpl = fetch } = {}) {
  const response = await fetchImpl(`https://api.github.com/repos/${repository}/${path}`, { method: body ? 'POST' : 'GET', redirect: 'error',
    signal: AbortSignal.timeout(20000), headers: { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28',
      ...(env.GH_TOKEN ? { authorization: `Bearer ${env.GH_TOKEN}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!body && response.status === 404) return null;
  assert.ok(response.ok, `GitHub refused ${body ? 'to write' : 'to read'} ${path.split('?')[0]} (HTTP ${response.status})`);
  return response.json();
}

/** Go takes the version of a module in a folder from a tag that starts with that folder. */
export const goTagPrefix = 'packages/go/';

/** The commit a version was released from, or null while it has no tag. */
export async function taggedCommit(version, api = github, prefix = '') {
  const tag = await api(`git/ref/tags/${prefix}v${version}`);
  assert.ok(tag === null || tag.object.type === 'commit', `${prefix}v${version} is not a tag that this job made`);
  return tag && tag.object.sha;
}

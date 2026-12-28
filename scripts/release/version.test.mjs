import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { changelogSection, checkVersion, compareVersions, generators, parseVersion, readRelease, releaseNotes, repositoryRoot, setVersion, versionFiles } from './version.mjs';

const { npm: current, python: currentPython, parts } = readRelease();
const next = `${parts[0]}.${parts[1]}.${parts[2]}-beta.${parts[3] + 1}`;

/** A copy of the real version files, with a changelog that has something to release. */
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'bota-release-version-'));
  for (const name of [...versionFiles, 'package-lock.json']) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    cpSync(join(repositoryRoot, name), join(root, name));
  }
  writeFileSync(join(root, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n\n- A change.\n');
  writeFileSync(join(root, 'release.json'), `{"version":"${current}","date":null}\n`);
  execFileSync('git', ['init', '-q', root], { env: { PATH: process.env.PATH } });
  return root;
}

test('every file in this repository has the one version', () => { checkVersion(); });

test('a version change renews every generated file that the package check compares', () => {
  const { scripts } = JSON.parse(readFileSync(join(repositoryRoot, 'packages/typescript/package.json'), 'utf8'));
  const compared = [...scripts.check.matchAll(/node (\S+\.mjs) --check/g)].map(match => match[1]);
  // The reviewed migration record does not follow the version.
  assert.deepEqual(generators, compared.filter(name => name !== 'migration-provenance.mjs'));
});

test('only beta versions are accepted and they map to one PyPI version', () => {
  assert.equal(parseVersion('1.20.3-beta.14').python, '1.20.3b14');
  for (const version of ['1.0.0', '1.0.0-rc.1', '1.0.0-beta', '01.0.0-beta.1', 'v1.0.0-beta.1', '1.0.0-beta.1\n', '1.0.0b1']) {
    assert.throws(() => parseVersion(version), /must look like/);
  }
  assert.ok(compareVersions('1.0.0-beta.10', '1.0.0-beta.9') > 0 && compareVersions('1.0.0-beta.1', '1.1.0-beta.0') < 0);
});

test('one command moves every version file and dates the changelog', () => {
  const root = fixture();
  setVersion(next, '2030-01-31', root);
  const release = checkVersion(root);
  assert.deepEqual([release.npm, release.date], [next, '2030-01-31']);
  for (const name of versionFiles) {
    const text = readFileSync(join(root, name), 'utf8');
    assert.ok(!text.includes(current) && !text.includes(`"${currentPython}"`), name);
  }
  assert.equal(releaseNotes(next, '2030-01-31', root), '- A change.');
  assert.equal(changelogSection(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), 'Unreleased'), '');
});

test('the first release keeps the version it already has, and no version is proposed twice', () => {
  const root = fixture();
  setVersion(current, '2030-01-31', root);
  assert.equal(checkVersion(root).date, '2030-01-31');
  for (const version of [current, '0.0.1-beta.0']) assert.throws(() => setVersion(version, '2030-02-01', root), /must be newer/);
  assert.throws(() => setVersion(next, '2030-02-01', root), /Write the customer changes/);
  assert.throws(() => setVersion(next, '2030-02-31', root), /YYYY-MM-DD/);
});

test('a missed file, a new copy of the version and an undated entry are all found', () => {
  const missed = fixture();
  const path = join(missed, 'packages/python/pyproject.toml');
  writeFileSync(path, readFileSync(path, 'utf8').replace(currentPython, '7.7.7b7'));
  assert.throws(() => checkVersion(missed), /pyproject\.toml has the version 7\.7\.7b7/);
  const copied = fixture();
  writeFileSync(join(copied, 'NOTES.md'), `Install ${current}\n`);
  assert.throws(() => checkVersion(copied), /differ from versionFiles/);
  const undated = fixture();
  writeFileSync(join(undated, 'release.json'), `{"version":"${current}","date":"2030-01-31"}\n`);
  assert.throws(() => checkVersion(undated), /no dated entry/);
});

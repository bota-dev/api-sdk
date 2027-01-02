// A release candidate is the files that CI qualified for one commit, plus the record that names them. A Go release has
// no file: customers get the tagged source, so the record holds its checksum.
//   node scripts/release/candidate.mjs java OUTPUT      collects the Java files that "mvn verify" just built
//   node scripts/release/candidate.mjs dotnet OUTPUT    collects the package that "dotnet pack" just built
//   node scripts/release/candidate.mjs assemble TYPESCRIPT_ARTIFACT PYTHON_ARTIFACT JAVA_ARTIFACT DOTNET_ARTIFACT OUTPUT
//   node scripts/release/candidate.mjs smoke CANDIDATE [--published]     clean installs, from the files or the registries
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { parseVersion, readRelease, repositoryRoot } from './version.mjs';

export const npmPackage = '@bota.dev/api-sdk', pypiPackage = 'bota-api-sdk';
export const mavenGroup = 'dev.bota', mavenArtifact = 'bota-api-sdk', nugetPackage = 'Bota.Api', goModule = 'github.com/bota-dev/api-sdk/packages/go';
export const recordName = 'release-record.json';
// The offline checks that an installed package must pass. They belong to one version, so they travel with its files.
const checks = { 'package-consumer.mjs': 'packages/typescript/package-consumer.mjs', 'package_consumer.py': 'packages/python/tests/package_consumer.py',
  'PackageConsumer.java': 'scripts/release/consumers/PackageConsumer.java', 'package_consumer.go': 'scripts/release/consumers/package_consumer.go',
  'PackageConsumer.cs': 'scripts/release/consumers/PackageConsumer.cs' };
export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));

export function fileNames({ npm, python }) {
  const java = `${mavenArtifact}-${npm}`;
  return { npm: `bota.dev-api-sdk-${npm}.tgz`, wheel: `bota_api_sdk-${python}-py3-none-any.whl`, sdist: `bota_api_sdk-${python}.tar.gz`,
    jar: `${java}.jar`, sources: `${java}-sources.jar`, javadoc: `${java}-javadoc.jar`, pom: `${java}.pom`, nupkg: `${nugetPackage}.${npm}.nupkg` };
}
const javaFiles = release => Object.values(fileNames(release)).filter(name => /\.(?:jar|pom)$/.test(name));

const entriesOf = path => execFileSync('unzip', ['-Z1', path], { encoding: 'utf8' }).split('\n').filter(entry => entry && !entry.endsWith('/'));

/**
 * A digest of what is inside a NuGet package. nuget.org adds its own signature file to every package, so the public
 * file never has the bytes that were sent, but everything else in it must be the same.
 */
export function nupkgContent(path) {
  const directory = mkdtempSync(join(tmpdir(), 'bota-nupkg-'));
  try {
    execFileSync('unzip', ['-q', path, '-d', directory]);
    // The names inside can hold characters that zip writes as %XX or [..]; reading the unpacked files avoids matching them.
    const names = readdirSync(directory, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile())
      .map(entry => relative(directory, join(entry.parentPath, entry.name))).filter(name => name !== '.signature.p7s').sort();
    return sha256(names.map(name => `${sha256(readFileSync(join(directory, name)))}  ${name}\n`).join(''));
  } finally { rmSync(directory, { recursive: true, force: true }); }
}

/** Says which commit the built files came from. */
function writeReceipt(output, name, version, files, root) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  const receipt = { source: { commit: git('rev-parse', 'HEAD'), dirty: git('status', '--porcelain') !== '' }, package: { name, version }, files };
  writeFileSync(join(output, 'qualification-receipt.json'), `${JSON.stringify(receipt, null, 2)}\n`);
  return receipt;
}

export function collectDotnet(output, root = repositoryRoot) {
  const release = readRelease(root), name = fileNames(release).nupkg, path = join(root, 'packages/dotnet/src/bin/Release', name);
  const content = entriesOf(path).filter(entry => !/^(?:_rels\/|package\/|\[Content_Types\]\.xml$)/.test(entry)).sort();
  assert.deepEqual(content, ['Bota.Api.nuspec', 'LICENSE', 'README.md', 'lib/net10.0/Bota.Api.dll', 'lib/net10.0/Bota.Api.xml'], `${name} has other files`);
  mkdirSync(output);
  copyFileSync(path, join(output, name));
  return writeReceipt(output, nugetPackage, release.npm, { [name]: sha256(readFileSync(join(output, name))) }, root);
}

export function collectJava(output, root = repositoryRoot) {
  const release = readRelease(root), files = {};
  mkdirSync(output);
  for (const name of javaFiles(release)) {
    const path = join(root, 'packages/java', name.endsWith('.pom') ? 'pom.xml' : `target/${name}`);
    if (name.endsWith('.jar')) {
      const entries = entriesOf(path);
      assert.ok(entries.includes('META-INF/LICENSE') || name.endsWith('-javadoc.jar'), `${name} has no license`);
      if (name === fileNames(release).jar) assert.ok(entries.every(entry => /^(?:META-INF|dev\/bota\/api)\//.test(entry)), `${name} has files of another package`);
    }
    copyFileSync(path, join(output, name));
    files[name] = sha256(readFileSync(join(output, name)));
  }
  return writeReceipt(output, `${mavenGroup}:${mavenArtifact}`, release.npm, files, root);
}

/** The checksum that Go records for the module, which is the one in a customer's go.sum. */
export function goModuleSum(version, commit, root = repositoryRoot) {
  const git = (...args) => execFileSync('git', args, { cwd: root, maxBuffer: 1 << 26 });
  const names = git('ls-tree', '-r', '-z', '--name-only', `${commit}:packages/go`).toString('utf8').split('\0').filter(Boolean);
  const lines = names.map(name => [`${goModule}@v${version}/${name}`, sha256(git('cat-file', 'blob', `${commit}:packages/go/${name}`))])
    .sort(([a], [b]) => a < b ? -1 : 1).map(([name, digest]) => `${digest}  ${name}\n`);
  return `h1:${createHash('sha256').update(lines.join('')).digest('base64')}`;
}

/** Copies the qualified files and writes the record; anything the receipts do not vouch for stops the release. */
export function assemble({ typescript, python, java, dotnet, output, commit, root = repositoryRoot, goSum = goModuleSum }) {
  const release = readRelease(root);
  const names = fileNames(release);
  const [ts, py, jv, dn] = [typescript, python, java, dotnet].map(directory => readJson(join(directory, 'qualification-receipt.json')));
  for (const receipt of [ts, py, jv, dn]) {
    assert.ok(receipt.source.commit === commit && receipt.source.dirty === false, 'The package was not qualified from this clean commit');
  }
  assert.ok(ts.package.name === npmPackage && ts.package.version === release.npm, 'The npm package has another name or version');
  assert.ok(py.package.name === pypiPackage && py.package.version === release.python, 'The PyPI package has another name or version');
  assert.ok(jv.package.name === `${mavenGroup}:${mavenArtifact}` && jv.package.version === release.npm, 'The Java package has another name or version');
  assert.ok(dn.package.name === nugetPackage && dn.package.version === release.npm, 'The .NET package has another name or version');
  const sources = [
    ['npm', names.npm, join(typescript, 'candidate.tgz'), ts.tarball.sha256],
    ['pypi', names.wheel, join(python, names.wheel), py.artifacts.wheel_sha256],
    ['pypi', names.sdist, join(python, names.sdist), py.artifacts.sdist_sha256],
    ...javaFiles(release).map(name => ['maven', name, join(java, name), jv.files[name]]),
    ['nuget', names.nupkg, join(dotnet, names.nupkg), dn.files[names.nupkg]],
  ];
  mkdirSync(output);
  const files = sources.map(([channel, name, path, expected]) => {
    const bytes = readFileSync(path);
    assert.equal(sha256(bytes), expected, `${name} is not the file that was qualified`);
    copyFileSync(path, join(output, name));
    return { channel, name, bytes: bytes.length, sha256: expected,
      ...(channel === 'npm' ? { integrity: `sha512-${createHash('sha512').update(bytes).digest('base64')}` } : {}),
      ...(channel === 'nuget' ? { content: nupkgContent(path) } : {}) };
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
  const record = { format: 3, repository: 'bota-dev/api-sdk', commit, version: release.npm, pythonVersion: release.python, date: release.date,
    apiContract: { customer: customer(), reads: contract('cohort.json', 'source-openapi.json.gz'),
      writes: contract('mutation-cohort.json', 'mutation-source-openapi.json.gz') }, files,
    goModule: { path: goModule, version: `v${release.npm}`, sum: goSum(release.npm, commit, root) }, consumerChecks };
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

/** Installs every package into empty projects and runs the candidate's own offline consumer checks there. */
export function smoke({ candidate, record, published, node = process.execPath, npmCli, python, javaHome = process.env.JAVA_HOME }) {
  const { npm, python: pythonVersion } = parseVersion(record.version);
  const run = (command, args, cwd, extra = {}) => execFileSync(command, args, { cwd, encoding: 'utf8', timeout: 300000, stdio: ['ignore', 'pipe', 'inherit'],
    env: clean({ HOME: cwd, PIP_CONFIG_FILE: '/dev/null', PIP_DISABLE_PIP_VERSION_CHECK: '1', ...extra }) });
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
  smokeJava({ candidate, version: npm, published, run, javaHome });
  smokeGo({ candidate, goModule: record.goModule, commit: record.commit, published, run });
  smokeDotnet({ candidate, version: npm, published, run });
}

function smokeDotnet({ candidate, version, published, run }) {
  const project = mkdtempSync(join(tmpdir(), 'bota-api-sdk-dotnet-'));
  copyFileSync(join(candidate, 'PackageConsumer.cs'), join(project, 'PackageConsumer.cs'));
  // The package needs no other one, so before publication the candidate folder is the only source.
  const source = published ? 'https://api.nuget.org/v3/index.json' : resolve(candidate);
  writeFileSync(join(project, 'NuGet.config'), `<configuration><packageSources><clear /><add key="source" value="${source}" /></packageSources></configuration>\n`);
  writeFileSync(join(project, 'consumer.csproj'), `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net10.0</TargetFramework><Nullable>enable</Nullable><InvariantGlobalization>true</InvariantGlobalization></PropertyGroup>
  <ItemGroup><PackageReference Include="${nugetPackage}" Version="[${version}]" /></ItemGroup>
</Project>\n`);
  run('dotnet', ['run', '--project', 'consumer.csproj'], project, { NUGET_PACKAGES: join(project, 'packages'), DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1' });
  console.log(`NuGet ${version}: clean install passed`);
}

function smokeJava({ candidate, version, published, run, javaHome }) {
  const project = mkdtempSync(join(tmpdir(), 'bota-api-sdk-java-'));
  mkdirSync(join(project, 'src/main/java'), { recursive: true });
  copyFileSync(join(candidate, 'PackageConsumer.java'), join(project, 'src/main/java/PackageConsumer.java'));
  // Before publication, a folder laid out as Maven Central would be stands in for it.
  const repository = join(project, 'central');
  if (!published) {
    const directory = join(repository, mavenGroup.replaceAll('.', '/'), mavenArtifact, version);
    mkdirSync(directory, { recursive: true });
    for (const name of javaFiles(parseVersion(version))) copyFileSync(join(candidate, name), join(directory, name));
  }
  writeFileSync(join(project, 'settings.xml'), '<settings/>\n');
  writeFileSync(join(project, 'pom.xml'), `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion><groupId>example</groupId><artifactId>consumer</artifactId><version>1</version>
  <properties><maven.compiler.release>17</maven.compiler.release><project.build.sourceEncoding>UTF-8</project.build.sourceEncoding></properties>
  ${published ? '' : `<repositories><repository><id>candidate</id><url>${pathToFileURL(repository)}</url></repository></repositories>`}
  <dependencies><dependency><groupId>${mavenGroup}</groupId><artifactId>${mavenArtifact}</artifactId><version>${version}</version></dependency></dependencies>
</project>\n`);
  run('mvn', ['--batch-mode', '--quiet', '--settings', 'settings.xml', `-Dmaven.repo.local=${join(project, 'repository')}`, 'compile',
    'org.apache.maven.plugins:maven-dependency-plugin:3.11.0:build-classpath', '-Dmdep.outputFile=classpath'], project, { JAVA_HOME: javaHome });
  run(join(javaHome, 'bin/java'), ['-cp', `target/classes:${readFileSync(join(project, 'classpath'), 'utf8').trim()}`, 'PackageConsumer'], project);
  console.log(`Maven ${version}: clean install passed`);
}

function smokeGo({ candidate, goModule: { path, version, sum }, commit, published, run }) {
  const project = mkdtempSync(join(tmpdir(), 'bota-api-sdk-go-'));
  copyFileSync(join(candidate, 'package_consumer.go'), join(project, 'main.go'));
  const environment = { GOTOOLCHAIN: 'local', GOFLAGS: '-modcacherw', GOPROXY: 'https://proxy.golang.org' };
  if (!published) {
    // Before the tag exists, a folder laid out as the module proxy would be stands in for it.
    const directory = join(project, 'proxy', path, '@v');
    mkdirSync(directory, { recursive: true });
    const git = (...args) => execFileSync('git', args, { cwd: repositoryRoot });
    writeFileSync(join(directory, `${version}.info`), JSON.stringify({ Version: version }));
    writeFileSync(join(directory, `${version}.mod`), git('cat-file', 'blob', `${commit}:packages/go/go.mod`));
    // Go refuses an archive with entries for folders, which git would write, so zip packs the files.
    const source = join(project, 'source'), tree = join(source, `${path}@${version}`);
    mkdirSync(tree, { recursive: true });
    git('archive', '--format=tar', `--output=${join(project, 'source.tar')}`, `${commit}:packages/go`);
    run('tar', ['-xf', join(project, 'source.tar'), '-C', tree], project);
    run('zip', ['-q', '-r', '-D', join(directory, `${version}.zip`), '.'], source);
    Object.assign(environment, { GOPROXY: String(pathToFileURL(join(project, 'proxy'))), GOSUMDB: 'off' });
  }
  run('go', ['mod', 'init', 'example.com/consumer'], project, environment);
  run('go', ['get', `${path}@${version}`], project, environment);
  const recorded = readFileSync(join(project, 'go.sum'), 'utf8').split('\n').find(line => line.startsWith(`${path} ${version} `));
  assert.equal(recorded, `${path} ${version} ${sum}`, 'Go gets another source than the qualified one');
  run('go', ['run', '.'], project, environment);
  console.log(`Go ${version}: clean install passed`);
}

function main([command, ...args], env = process.env) {
  if (command === 'java' && args.length === 1) return console.log(JSON.stringify(collectJava(args[0]), null, 2));
  if (command === 'dotnet' && args.length === 1) return console.log(JSON.stringify(collectDotnet(args[0]), null, 2));
  if (command === 'assemble' && args.length === 5) {
    const [typescript, python, java, dotnet, output] = args;
    const record = assemble({ typescript, python, java, dotnet, output, commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() });
    return console.log(JSON.stringify(record, null, 2));
  }
  const [candidate, flag] = args;
  assert.ok(command === 'smoke' && candidate && (flag === undefined || flag === '--published'), 'Usage: candidate.mjs java OUTPUT | dotnet OUTPUT | assemble TYPESCRIPT PYTHON JAVA DOTNET OUTPUT | smoke CANDIDATE [--published]');
  smoke({ candidate, published: Boolean(flag), record: loadCandidate(candidate).record, npmCli: env.SDK_NPM_CLI, python: env.PYTHON_EXE });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; }
}

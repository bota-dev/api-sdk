import { lockUrl } from './workspace.mjs';
import assert from 'node:assert/strict';
import openapiTS, { astToString } from 'openapi-typescript';
import { readFile, writeFile } from 'node:fs/promises';
import { cohort, digest, json } from './project.mjs';
import { inlineResponseHeaderReferences } from './header-references.mjs';
import { renderApiClient } from './api-generation.mjs';
import { verifyOperations } from '../../contract/operations.mjs';

// Grouped methods for the whole customer audience come from the one pinned description in
// contract/ and its operation table. The first beta's two inputs are not read here.
const check = process.argv.includes('--check');
const read = file => readFile(new URL(`./${file}`, import.meta.url));
const { pin, document, expected, table } = await verifyOperations();
assert.equal(await readFile(new URL('../../contract/operations.json', import.meta.url), 'utf8'), expected, 'api_operation_table_drift');
const ownPackage = JSON.parse(await read('package.json'));
assert.ok(ownPackage.devDependencies[cohort.generator.name] === cohort.generator.version &&
  ownPackage.devDependencies.typescript === cohort.typescript, 'tool_pin_mismatch');
const schema = astToString(await openapiTS(inlineResponseHeaderReferences(document), {
  alphabetize: true,
  // A server default does not make an optional wire property required.
  defaultNonNullable: false,
}));
const summaries = {};
for (const item of Object.values(document.paths)) {
  for (const operation of Object.values(item)) if (typeof operation?.summary === 'string') summaries[operation.operationId] = operation.summary;
}
const { client } = renderApiClient(table.supported, summaries);
const operations = json({ descriptionSha256: pin.sha256, operations: table.supported });
const provenance = json({
  version: 1, status: 'beta-generated-customer-operations',
  description: { path: 'contract/customer-openapi.json', sha256: pin.sha256, source: pin.source },
  operationTableSha256: digest(expected), operationCount: table.supported.length, unsupportedOperationCount: table.unsupported.length,
  generator: cohort.generator, typescript: cohort.typescript, lockSha256: digest(await readFile(lockUrl)),
  generatorScriptSha256: digest(await read('generate-api.mjs')), rendererScriptSha256: digest(await read('api-generation.mjs')),
  headerAdapterScriptSha256: digest(await read('header-references.mjs')), contractSha256: digest(await read('api-contract.ts')),
  schemaSha256: digest(schema), operationsSha256: digest(operations), clientSourceSha256: digest(client),
});
for (const [name, content] of [['api-schema.d.ts', schema], ['api-operations.json', operations], ['api-client.ts', client], ['api-provenance.json', provenance]]) {
  const target = new URL(`./generated/${name}`, import.meta.url);
  if (check) assert.equal(await readFile(target, 'utf8'), content, `api_client_drift:${name}`);
  else await writeFile(target, content);
}
console.log(`${check ? 'Verified' : 'Generated'} ${table.supported.length} grouped customer operations; ${digest(client)}`);

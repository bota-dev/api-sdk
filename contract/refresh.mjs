import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// The one pinned API description that both clients are generated from: the
// customer part of the public OpenAPI description, and nothing else.
export const digest = value => createHash('sha256').update(value).digest('hex');
export const json = value => `${JSON.stringify(value, null, 2)}\n`;
export const methods = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'];
export const baseUrl = 'https://api.bota.dev/v1';
export const audience = 'customer';
const source = { repository: 'bota-dev/docs', path: 'api-reference/openapi.json' };
const topLevel = ['openapi', 'info', 'servers', 'security', 'tags', 'components', 'paths', 'webhooks'];
const componentKinds = new Set(['schemas', 'responses', 'parameters', 'requestBodies', 'headers', 'securitySchemes']);
// Customer operations that the docs description has but the API does not offer to customers yet. They are not
// pinned, so no client gets them. Take an entry out only when the operation is available in production.
export const notAvailableYet = {
  operations: ['postEndUserErasures', 'getEndUserErasures', 'getEndUserErasuresById', 'getEndUserErasuresByIdReceipt',
    'postEndUserErasuresByIdCancel', 'postDevicesByIdCommandsPending'],
  // Sentences of other operations that send a reader to one of them.
  sentences: {
    deleteEndUsersById: ' This is not an erasure: use POST /end-user-erasures to remove the content.',
    getDevicesByIdCommandsPending: ' Signed command discovery uses POST on this resource.',
  },
};
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Every operation, in the description's order. */
export function operations(document) {
  const list = [];
  for (const [path, item] of Object.entries(document.paths)) {
    assert.ok(record(item) && !item.servers && !item.$ref, 'contract_path_item');
    for (const method of methods) {
      if (!Object.hasOwn(item, method)) continue;
      assert.ok(record(item[method]) && !item[method].servers, 'contract_operation');
      list.push({ method: method.toUpperCase(), path, item, operation: item[method] });
    }
  }
  return list;
}

function usedComponents(document) {
  const used = new Set();
  const add = ref => {
    assert.match(ref, /^#\/components\/[A-Za-z]+\/[^/~]+$/, 'contract_nonlocal_reference');
    if (used.has(ref)) return;
    used.add(ref);
    const [, , kind, name] = ref.split('/');
    assert.ok(componentKinds.has(kind) && Object.hasOwn(document.components?.[kind] ?? {}, name), `contract_missing_reference:${ref}`);
    walk(document.components[kind][name]);
  };
  const walk = value => {
    if (Array.isArray(value)) { value.forEach(walk); return; }
    if (!record(value)) return;
    if (typeof value.$ref === 'string') add(value.$ref);
    for (const target of Object.values(value.discriminator?.mapping ?? {})) add(target);
    for (const [key, child] of Object.entries(value)) {
      if (key === 'security' && Array.isArray(child)) {
        for (const requirement of child) for (const scheme of Object.keys(requirement)) add(`#/components/securitySchemes/${scheme}`);
      }
      walk(child);
    }
  };
  walk({ paths: document.paths, security: document.security });
  return used;
}

/** What the clients rely on: only named customer operations, and exactly the components they use. */
export function verifyDescription(document) {
  assert.ok(record(document) && Object.keys(document).every(key => topLevel.includes(key)), 'contract_top_level');
  assert.equal(document.openapi, '3.1.0', 'contract_openapi_version');
  assert.equal(document.servers?.[0]?.url, baseUrl, 'contract_base_url');
  assert.deepEqual(document.webhooks ?? {}, {}, 'contract_webhooks');
  const list = operations(document);
  const ids = new Set();
  const names = new Set();
  for (const { method, path, operation } of list) {
    assert.equal(operation['x-bota-audience'], audience, `contract_operation_audience:${method} ${path}`);
    assert.match(operation.operationId, /^[a-z][A-Za-z0-9]*$/, 'contract_operation_id');
    assert.ok(!ids.has(operation.operationId), 'contract_duplicate_operation_id');
    ids.add(operation.operationId);
    const sdk = operation['x-bota-sdk'];
    assert.ok(record(sdk) && /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/.test(sdk.group) && /^[a-z][a-z0-9_]*$/.test(sdk.method),
      `contract_sdk_name:${method} ${path}`);
    assert.ok(!names.has(`${sdk.group}.${sdk.method}`), 'contract_duplicate_sdk_name');
    names.add(`${sdk.group}.${sdk.method}`);
  }
  assert.ok(Object.values(document.paths).every(item => methods.some(method => Object.hasOwn(item, method))), 'contract_empty_path');
  const used = usedComponents(document);
  for (const [kind, values] of Object.entries(document.components ?? {})) {
    assert.ok(componentKinds.has(kind), 'contract_component_kind');
    for (const name of Object.keys(values)) assert.ok(used.has(`#/components/${kind}/${name}`), `contract_unused_component:${kind}/${name}`);
  }
  return list;
}

/** The customer part must be a copy from the docs description: nothing added, changed or missing. */
export function verifyAgainstSource(document, published) {
  for (const key of ['openapi', 'info', 'servers', 'security']) assert.deepEqual(document[key], published[key], `contract_source_${key}`);
  for (const tag of document.tags ?? []) assert.ok(published.tags.some(item => item.name === tag.name && item.description === tag.description), 'contract_source_tag');
  const key = entry => `${entry.method} ${entry.path}`;
  const expected = new Map(operations(published).filter(entry => entry.operation['x-bota-audience'] === audience).map(entry => [key(entry), entry]));
  const actual = operations(document);
  assert.deepEqual(actual.map(key), [...expected.keys()], 'contract_source_operations');
  for (const entry of actual) assert.deepEqual(entry.operation, expected.get(key(entry)).operation, `contract_source_operation:${key(entry)}`);
  for (const [path, item] of Object.entries(document.paths)) {
    for (const [name, value] of Object.entries(item)) {
      if (!methods.includes(name)) assert.deepEqual(value, published.paths[path][name], `contract_source_path:${path}`);
    }
  }
  for (const [kind, values] of Object.entries(document.components ?? {})) {
    for (const [name, value] of Object.entries(values)) {
      assert.ok(Object.hasOwn(published.components?.[kind] ?? {}, name), `contract_source_component_missing:${kind}/${name}`);
      assert.deepEqual(value, published.components[kind][name], `contract_source_component:${kind}/${name}`);
    }
  }
}

/** The exact customer part without the operations that are not available yet, and nothing else changed.
 * Every entry of the list must match, so an entry that no longer applies stops the refresh. */
export function withoutUnavailable(document) {
  const result = structuredClone(document);
  const missing = new Set(notAvailableYet.operations);
  const sentences = new Map(Object.entries(notAvailableYet.sentences));
  for (const { method, path, item, operation } of operations(result)) {
    const id = operation.operationId;
    if (missing.delete(id)) {
      delete item[method.toLowerCase()];
      if (!methods.some(name => Object.hasOwn(item, name))) delete result.paths[path];
    } else if (sentences.has(id)) {
      const parts = operation.description.split(sentences.get(id));
      assert.equal(parts.length, 2, `contract_unavailable_sentence:${id}`);
      operation.description = parts.join('');
      sentences.delete(id);
    }
  }
  assert.deepEqual([...missing, ...sentences.keys()], [], 'contract_unavailable_operation');
  const used = usedComponents(result);
  for (const [kind, values] of Object.entries(result.components ?? {})) {
    for (const name of Object.keys(values)) if (!used.has(`#/components/${kind}/${name}`)) delete values[name];
  }
  return result;
}

export async function verifyPin(directory = new URL('./', import.meta.url)) {
  const pin = JSON.parse(await readFile(new URL('./pin.json', directory)));
  const bytes = await readFile(new URL('./customer-openapi.json', directory));
  assert.deepEqual(Object.keys(pin), ['version', 'source', 'audience', 'baseUrl', 'sha256', 'operationCount'], 'contract_pin_shape');
  assert.equal(pin.version, 1);
  assert.deepEqual(Object.keys(pin.source), ['repository', 'commit', 'path', 'sha256'], 'contract_pin_source');
  assert.ok(pin.source.repository === source.repository && pin.source.path === source.path, 'contract_pin_source');
  assert.match(pin.source.commit, /^[a-f0-9]{40}$/);
  assert.match(pin.source.sha256, /^[a-f0-9]{64}$/);
  assert.ok(pin.audience === audience && pin.baseUrl === baseUrl, 'contract_pin_audience');
  assert.equal(digest(bytes), pin.sha256, 'contract_pin_digest');
  const document = JSON.parse(bytes);
  assert.equal(json(document), bytes.toString('utf8'), 'contract_pin_format');
  const list = verifyDescription(document);
  assert.equal(list.length, pin.operationCount, 'contract_pin_operation_count');
  assert.ok(!list.some(entry => notAvailableYet.operations.includes(entry.operation.operationId)), 'contract_pin_unavailable');
  return { pin, bytes, document };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--check') {
    const { pin } = await verifyPin();
    console.log(`Verified the pinned customer API description: ${pin.operationCount} operations; ${pin.sha256}`);
  } else {
    assert.equal(args.length, 3, 'usage: node contract/refresh.mjs CUSTOMER_ONLY_OUTPUT DOCS_OPENAPI DOCS_COMMIT | --check');
    assert.match(args[2], /^[a-f0-9]{40}$/, 'contract_docs_commit');
    const output = await readFile(args[0]);
    const sourceBytes = await readFile(args[1]);
    const complete = JSON.parse(output);
    assert.equal(json(complete), output.toString('utf8'), 'contract_output_format');
    verifyDescription(complete);
    verifyAgainstSource(complete, JSON.parse(sourceBytes));
    const document = withoutUnavailable(complete);
    const count = verifyDescription(document).length;
    const bytes = json(document);
    await writeFile(new URL('./customer-openapi.json', import.meta.url), bytes);
    await writeFile(new URL('./pin.json', import.meta.url), json({ version: 1,
      source: { repository: source.repository, commit: args[2], path: source.path, sha256: digest(sourceBytes) }, audience, baseUrl, sha256: digest(bytes), operationCount: count }));
    console.log(`Pinned ${count} customer operations, left out ${notAvailableYet.operations.length} that are not available yet; ${digest(bytes)}`);
  }
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { notAvailableYet, operations, verifyAgainstSource, verifyDescription, verifyPin, withoutUnavailable } from './refresh.mjs';

const { pin, document } = await verifyPin();
const copy = () => structuredClone(document);

test('the pin is the customer part only, with a name for every operation', () => {
  assert.equal(pin.operationCount, 129);
  const list = verifyDescription(document);
  assert.ok(list.every(entry => entry.operation['x-bota-audience'] === 'customer' && entry.operation['x-bota-sdk']));
  assert.equal(new Set(list.map(entry => entry.operation.operationId)).size, list.length);
});

test('a description with another audience, a missing name or loose components is refused', () => {
  const preview = copy();
  preview.paths['/end-users'].get['x-bota-audience'] = 'gated-preview';
  assert.throws(() => verifyDescription(preview), /contract_operation_audience/);
  const unnamed = copy();
  delete unnamed.paths['/end-users'].get['x-bota-sdk'];
  assert.throws(() => verifyDescription(unnamed), /contract_sdk_name/);
  const duplicate = copy();
  duplicate.paths['/end-users'].get['x-bota-sdk'] = { ...duplicate.paths['/devices'].get['x-bota-sdk'] };
  assert.throws(() => verifyDescription(duplicate), /contract_duplicate_sdk_name/);
  const unused = copy();
  unused.components.schemas.NotReferenced = { type: 'object' };
  assert.throws(() => verifyDescription(unused), /contract_unused_component/);
  const dangling = copy();
  delete dangling.components.schemas.EndUser;
  assert.throws(() => verifyDescription(dangling), /contract_missing_reference/);
  const remote = copy();
  remote.paths['/end-users'].get.responses['200'] = { $ref: 'https://example.invalid/response.json' };
  assert.throws(() => verifyDescription(remote), /contract_nonlocal_reference/);
});

test('a refresh accepts only an exact copy of the customer part of the docs description', () => {
  const published = copy();
  published.paths['/preview-only'] = { get: { operationId: 'getPreviewOnly', 'x-bota-audience': 'gated-preview', responses: {} } };
  published.components.schemas.PreviewOnly = { type: 'object' };
  verifyAgainstSource(document, published);
  const changed = copy();
  changed.paths['/end-users'].get.summary = 'Changed after the copy';
  assert.throws(() => verifyAgainstSource(changed, published), /contract_source_operation:GET \/end-users/);
  const missing = copy();
  delete missing.paths['/auth/identity'];
  assert.throws(() => verifyAgainstSource(missing, published), /contract_source_operations/);
  const component = copy();
  component.components.schemas.EndUser.description = 'Changed after the copy';
  assert.throws(() => verifyAgainstSource(component, published), /contract_source_component:schemas\/EndUser/);
  const promoted = structuredClone(published);
  promoted.paths['/preview-only'].get['x-bota-audience'] = 'customer';
  assert.throws(() => verifyAgainstSource(document, promoted), /contract_source_operations/);
});

// A complete description again: the pin plus a small stand-in for each operation that is not available yet.
function complete() {
  const document = copy();
  notAvailableYet.operations.forEach((operationId, index) => {
    document.paths[`/not-available-${index}`] = { post: { operationId, 'x-bota-audience': 'customer', 'x-bota-sdk': { group: 'not_available', method: `call_${index}` },
      responses: { 200: { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/NotAvailableYet' } } } } } } };
  });
  document.components.schemas.NotAvailableYet = { type: 'object', properties: { nested: { $ref: '#/components/schemas/NotAvailableNested' } } };
  document.components.schemas.NotAvailableNested = { type: 'object' };
  const byId = new Map(operations(document).map(entry => [entry.operation.operationId, entry.operation]));
  for (const [operationId, sentence] of Object.entries(notAvailableYet.sentences)) byId.get(operationId).description += sentence;
  return document;
}

test('operations that are not available yet are left out by an explicit list, and nothing else changes', () => {
  const whole = complete();
  assert.equal(verifyDescription(whole).length, 129 + notAvailableYet.operations.length);
  assert.deepEqual(withoutUnavailable(whole), document);
  assert.equal(verifyDescription(whole).length, 129 + notAvailableYet.operations.length, 'the input is left as given');
  assert.ok(!operations(document).some(entry => notAvailableYet.operations.includes(entry.operation.operationId)));
  // An entry that no longer matches stops the refresh, so the list cannot go stale.
  assert.throws(() => withoutUnavailable(document), /contract_unavailable_sentence/);
  const renamed = complete();
  renamed.paths['/not-available-0'].post.operationId = 'renamedOperation';
  assert.throws(() => withoutUnavailable(renamed), /contract_unavailable_operation/);
});

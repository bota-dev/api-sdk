import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { certifiedReads, planOperations, reasons, verifyOperations } from './operations.mjs';

const { document, expected, table } = await verifyOperations();
const change = edit => { const changed = structuredClone(document); edit(changed); return changed; };

test('the committed table is what the pinned description gives: 124 generated, 11 left out with a reason', async () => {
  assert.equal(await readFile(new URL('./operations.json', import.meta.url), 'utf8'), expected);
  assert.equal(table.supported.length, 124); assert.equal(table.unsupported.length, 11);
  assert.ok(table.unsupported.every(entry => reasons[entry.reason]));
  assert.deepEqual(Object.fromEntries(Object.keys(reasons).map(reason => [reason, table.unsupported.filter(entry => entry.reason === reason).length])),
    { streamed_answer: 4, binary_request_body: 2, binary_response_body: 1, request_headers: 3, no_success_response: 1 });
  assert.equal(new Set([...table.supported, ...table.unsupported].map(entry => `${entry.group}.${entry.name}`)).size, 135);
});

test('only the eleven certified reads are marked for retries, and no write is', () => {
  assert.deepEqual(table.supported.filter(entry => entry.retry).map(entry => entry.operationId).sort(), [...certifiedReads].sort());
  assert.ok(table.supported.every(entry => !entry.retry || entry.method === 'GET'));
  assert.throws(() => planOperations(change(changed => { delete changed.paths['/devices'].get; })), /operations_certified_reads/);
  assert.throws(() => planOperations(change(changed => {
    changed.paths['/devices'].post.operationId = 'getDevices'; changed.paths['/devices'].get.operationId = 'postDevices';
  })), /operations_retry_admission/);
});

test('an operation the runtime cannot send or read is left out, not half generated', () => {
  const read = changed => changed.paths['/config'].get;
  for (const [reason, edit] of [
    ['streamed_answer', changed => { read(changed).responses[200].content['text/event-stream'] = {}; }],
    ['binary_response_body', changed => { read(changed).responses[200].content = { 'application/octet-stream': {} }; }],
    ['request_headers', changed => { read(changed).parameters = [{ in: 'header', name: 'X-Example', required: true, schema: { type: 'string' } }]; }],
    ['no_success_response', changed => { delete read(changed).responses[200]; }],
    ['binary_request_body', changed => { changed.paths['/end-users'].post.requestBody.content = { 'application/octet-stream': {} }; }],
  ]) {
    const plan = planOperations(change(edit));
    const id = reason === 'binary_request_body' ? 'postEndUsers' : 'getConfig';
    assert.equal(plan.unsupported.find(entry => entry.operationId === id)?.reason, reason);
    assert.equal(plan.supported.some(entry => entry.operationId === id), false);
  }
  // A certified read that can no longer be generated is a contract change to review, not a silent removal.
  assert.throws(() => planOperations(change(changed => { delete changed.paths['/auth/identity'].get.responses[200]; })), /operations_certified_reads/);
});

test('a description outside the bounded subset stops generation', () => {
  const devices = changed => changed.paths['/devices'].get;
  for (const [pattern, edit] of [
    [/operations_parameter_keyword/, changed => { devices(changed).parameters[0].schema.format2 = 'x'; }],
    [/operations_parameter_type/, changed => { devices(changed).parameters[0].schema = { type: 'array' }; }],
    [/operations_parameter/, changed => { devices(changed).parameters[0] = { $ref: '#/components/parameters/Missing' }; }],
    [/operations_parameter_override/, changed => { devices(changed).parameters.push(devices(changed).parameters[0]); }],
    [/operations_path_parameters/, changed => { changed.paths['/devices/{id}'].get.parameters = []; }],
    [/operations_pagination_mark/, changed => { devices(changed)['x-bota-pagination'].style = 'offset'; }],
    [/operations_cursor_mark/, changed => { delete devices(changed)['x-bota-pagination'].next_cursor_field; }],
    [/operations_cursor_parameter/, changed => { devices(changed)['x-bota-pagination'].cursor_param = 'limit'; }],
    [/operations_cursor_parameter/, changed => { devices(changed).responses[202] = devices(changed).responses[200]; }],
    [/operations_pagination_method/, changed => { changed.paths['/devices'].post['x-bota-pagination'] = devices(changed)['x-bota-pagination']; }],
    [/operations_response_status/, changed => { devices(changed).responses[302] = {}; }],
    [/operations_body_object/, changed => { changed.paths['/end-users'].post.requestBody.content['application/json'].schema = { type: 'array' }; }],
    [/operations_get_with_body/, changed => { devices(changed).requestBody = { content: { 'application/json': { schema: { type: 'object' } } } }; }],
  ]) assert.throws(() => planOperations(change(edit)), pattern);
});

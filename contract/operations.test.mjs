import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { certifiedReads, deviceSoftwareNote, needsDeviceSoftware, planOperations, reasons, renderOperations, verifyOperations } from './operations.mjs';
import { allows, casesText, planCases } from './cases.mjs';

const { document, expected, table } = await verifyOperations();
const change = edit => { const changed = structuredClone(document); edit(changed); return changed; };

test('the committed table is what the pinned description gives: 121 generated, 11 left out with a reason', async () => {
  assert.equal(await readFile(new URL('./operations.json', import.meta.url), 'utf8'), expected);
  assert.equal(table.supported.length, 121); assert.equal(table.unsupported.length, 11);
  assert.ok(table.unsupported.every(entry => reasons[entry.reason]));
  assert.deepEqual(Object.fromEntries(Object.keys(reasons).map(reason => [reason, table.unsupported.filter(entry => entry.reason === reason).length])),
    { streamed_answer: 4, binary_request_body: 2, binary_response_body: 1, request_headers: 3, no_success_response: 1 });
  assert.equal(new Set([...table.supported, ...table.unsupported].map(entry => `${entry.group}.${entry.name}`)).size, 132);
});

test('only the eleven certified reads are marked for retries, and no write is', () => {
  assert.deepEqual(table.supported.filter(entry => entry.retry).map(entry => entry.operationId).sort(), [...certifiedReads].sort());
  assert.ok(table.supported.every(entry => !entry.retry || entry.method === 'GET'));
  assert.throws(() => planOperations(change(changed => { delete changed.paths['/devices'].get; })), /operations_certified_reads/);
  assert.throws(() => planOperations(change(changed => {
    changed.paths['/devices'].post.operationId = 'getDevices'; changed.paths['/devices'].get.operationId = 'postDevices';
  })), /operations_retry_admission/);
});

test('the ten operations that need device software carry the note, and a name that no longer applies stops generation', () => {
  assert.deepEqual(table.supported.filter(entry => entry.note).map(entry => [entry.operationId, entry.note]).sort(),
    needsDeviceSoftware.map(id => [id, deviceSoftwareNote]).sort());
  assert.equal(needsDeviceSoftware.length, 10);
  assert.equal(renderOperations(table).split(deviceSoftwareNote).length, 11);
  assert.throws(() => planOperations(change(changed => { delete changed.paths['/devices/{id}/find-grant']; })), /operations_device_software/);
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

test('the committed shared cases and the readable table are what the operation table gives', async () => {
  const cases = planCases(table);
  assert.equal(await readFile(new URL('./cases.json', import.meta.url), 'utf8'), casesText(cases));
  assert.deepEqual(JSON.parse(casesText(cases)), JSON.parse(JSON.stringify(cases)));
  assert.equal(await readFile(new URL('./OPERATIONS.md', import.meta.url), 'utf8'), renderOperations(table));
  const text = renderOperations(table);
  for (const entry of [...table.supported, ...table.unsupported]) assert.equal(text.split(`| \`${entry.method} ${entry.path}\` |`).length, 2, entry.operationId);
  // Every operation has a case that is sent and one that is refused; nothing is sent for a refusal.
  for (const entry of table.supported) {
    const own = cases.calls.filter(item => item.operationId === entry.operationId);
    assert.ok(own.some(item => item.result && item.sent.method === entry.method) && own.some(item => item.sends === 0), entry.operationId);
    assert.equal(own.some(item => item.sends === 2), entry.retry, entry.operationId);
  }
  assert.ok(cases.calls.every(item => item.sends === 0 ? item.error.kind === 'invalid_input' && !item.reply && !item.sent : item.reply));
  assert.ok(cases.calls.every(item => !item.error || (item.error.outcome !== undefined) === (table.supported.find(entry => entry.operationId === item.operationId).method !== 'GET')));
  assert.equal(new Set(cases.pages.map(item => item.operationId)).size, 8);
  // The reading that picks the values: a number past the exact integer range is never sendable.
  assert.equal(allows({ type: 'number' }, 2 ** 53), false); assert.equal(allows({ type: 'number' }, 2 ** 53 - 1), true);
  assert.equal(allows({ type: ['integer', 'null'] }, null), false); assert.equal(allows({ type: 'integer' }, 1.5), false);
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

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { verifyOperations } from './operations.mjs';
import { planSamples, samplesText } from './samples.mjs';
import { camel, goName, javaName, pascal, planTypes } from './types.mjs';

const { document, table } = await verifyOperations();
const plan = planTypes(document, table);
const model = name => plan.models.find(item => item.name === name);
const field = (name, property) => model(name).fields.find(item => item.name === property);

/** The types of a made-up description with one operation that answers with this schema. */
function answer(schema, schemas = {}) {
  const operation = { operationId: 'getThing', summary: 'Get Thing', 'x-bota-audience': 'customer', 'x-bota-sdk': { group: 'things', method: 'get' },
    responses: { 200: { description: 'x', content: { 'application/json': { schema } } } } };
  const entry = { operationId: 'getThing', group: 'things', name: 'get', method: 'GET', path: '/things', parameters: [], body: 'none', success: { 200: 'json' }, retry: false };
  const made = { ...document, paths: { '/things': { get: operation } }, components: { schemas } };
  return { ...planTypes(made, { supported: [entry] }), samples: planSamples(made, { supported: [entry] }).operations[0].answers.map(item => item.body) };
}
const object = (properties, required = []) => ({ type: 'object', properties, required });

test('names in the styles of the languages', () => {
  assert.equal(pascal('end_users'), 'EndUsers'); assert.equal(camel('end_user_id'), 'endUserId');
  assert.deepEqual(['end_user_id', 'audio_url', 'relation_recording_ids', 'ota', 'identity', 'api_requests'].map(goName),
    ['EndUserID', 'AudioURL', 'RelationRecordingIDs', 'OTA', 'Identity', 'APIRequests']);
  assert.deepEqual(['end_user_id', 'finalize', 'default'].map(javaName), ['endUserId', 'finalize_', 'default_']);
});

test('every method has types, and no field that the description explains is left as unknown JSON', () => {
  assert.equal(plan.operations.length, table.supported.length);
  for (const entry of plan.operations) {
    assert.equal(entry.bodyType !== undefined, entry.body !== 'none', entry.operationId);
    assert.equal(entry.resultType !== undefined, Object.values(entry.success).includes('json'), entry.operationId);
    assert.notEqual(entry.bodyType?.kind, 'json', entry.operationId); assert.notEqual(entry.resultType?.kind, 'json', entry.operationId);
  }
  const unknown = plan.models.flatMap(item => item.fields.filter(part => part.type.kind === 'json').map(part => `${item.name}.${part.name}`));
  assert.deepEqual(unknown, ['EndUserWrite.deleted_at']); // It is always null.
  const named = [...plan.models, ...plan.values].map(item => item.name);
  assert.ok(named.every(name => /^[A-Z][A-Za-z0-9]+$/.test(name)) && new Set(named).size === named.length);
  assert.deepEqual(plan.groups.flatMap(group => group.operations.map(entry => entry.operationId)).sort(), table.supported.map(entry => entry.operationId).sort());
});

test('a count that can be text stays exact, and a field keeps whether it is required and can be null', () => {
  assert.deepEqual(field('Recording', 'file_size_bytes').type, { kind: 'exact' });
  assert.equal(field('Recording', 'file_size_bytes').nullable, true); assert.equal(field('Recording', 'file_size_bytes').required, true);
  assert.equal(field('Recording', 'id').nullable, false);
  assert.ok(model('EndUserCreateRequest').sent && !model('EndUserCreateRequest').received); assert.ok(model('EndUser').received && !model('EndUser').sent);
});

test('one of several objects becomes one type: a field is required only when every alternative requires it', () => {
  const { models, samples } = answer({ oneOf: [object({ kind: { type: 'string', enum: ['a'] }, left: { type: 'string' } }, ['kind', 'left']),
    object({ kind: { type: 'string', enum: ['b'] }, right: { type: 'integer' } }, ['kind', 'right'])] });
  assert.deepEqual(models[0].fields.map(item => [item.name, item.type.kind, item.required]), [['kind', 'string', true], ['left', 'string', false], ['right', 'integer', false]]);
  assert.deepEqual(samples.slice(0, 2).map(item => Object.keys(item)), [['kind', 'left'], ['kind', 'right']]);
});

test('all of several objects becomes one type with every field', () => {
  const { models } = answer({ allOf: [{ $ref: '#/components/schemas/Base' }, object({ more: { type: 'boolean' } }, ['more'])] }, { Base: object({ id: { type: 'string' } }, ['id']) });
  assert.deepEqual(models[0].fields.map(item => [item.name, item.required]), [['id', true], ['more', true]]);
});

test('a type without a name never takes the name of a described type', () => {
  const { models } = answer(object({ usage: { $ref: '#/components/schemas/Usage' }, period: { $ref: '#/components/schemas/UsagePeriod' } }), {
    Usage: object({ period: object({ start: { type: 'string' } }) }), UsagePeriod: object({ count: { type: 'integer' } }) });
  const of = name => models.find(item => item.name === name);
  assert.deepEqual(of('Usage').fields[0].type, { kind: 'model', name: 'UsagePeriodObject' });
  assert.deepEqual([of('UsagePeriodObject').fields[0].name, of('UsagePeriod').fields[0].name], ['start', 'count']);
  // Two other types that would get the same name stop generation.
  assert.throws(() => answer(object({ a_b: object({ x: { type: 'string' } }), 'a-b': object({ y: { type: 'string' } }) })), /types_name_conflict/);
});

test('the examples are current, hold no real data, and use every field and every alternative', async () => {
  const samples = planSamples(document, table);
  const text = samplesText(samples);
  assert.equal(await readFile(new URL('./samples.json', import.meta.url), 'utf8'), text);
  assert.deepEqual(JSON.parse(text), JSON.parse(JSON.stringify(samples)));
  const recording = samples.operations.find(item => item.operationId === 'getRecordingsById').answers;
  const all = new Set(recording.flatMap(item => Object.keys(item.body)));
  assert.ok(model('RecordingDetail').fields.every(item => all.has(item.name)));
  assert.ok(recording.some(item => item.body.file_size_bytes === '9223372036854775807') && recording.some(item => item.body.file_size_bytes === Number.MAX_SAFE_INTEGER));
  assert.ok(recording.some(item => item.body.file_size_bytes === null));
  assert.ok(!/https?:|\bsk_|@/.test(text));
});

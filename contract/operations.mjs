import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { json, operations as described, verifyPin } from './refresh.mjs';
import { casesText, planCases } from './cases.mjs';
import { planSamples, samplesText } from './samples.mjs';
import { goName, javaName, pascal } from './types.mjs';

// One language-neutral table of what the clients generate and what they leave out,
// derived from the pinned description. Every generator reads it; none decides again.

/** The reads certified for automatic retries. Deliberate admission: a new GET is not retried. */
export const certifiedReads = ['getAuthIdentity', 'getEndUsers', 'getEndUsersById', 'getDevices', 'getDevicesById',
  'getRecordings', 'getRecordingsById', 'getTranscriptions', 'getTranscriptionsById', 'getSummaries', 'getSummariesById'];
/** Operations that do nothing useful until the device runs software with the feature: find device, recording marks and streaming. */
export const needsDeviceSoftware = ['postDevicesByIdFindBinding', 'postDevicesByIdFindBindingAck', 'postDevicesByIdFindGrant',
  'getRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkersAuthorization',
  'postRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkersAuthorization',
  'postRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkersBatch',
  'getRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkers',
  'getRecordingsByIdMarkers', 'getRecordingsByIdStreamingProgress', 'getRecordingsByIdStreamingStatus'];
export const deviceSoftwareNote = 'Needs device software that supports this feature.';
export const reasons = {
  streamed_answer: 'The answer can be an event stream. It needs maintained code and its own recovery rules.',
  binary_request_body: 'The request body is not JSON. The runtime sends JSON only.',
  binary_response_body: 'The answer can be a file. The runtime reads JSON only.',
  request_headers: 'The operation takes request headers. The runtime does not send operation headers.',
  no_success_response: 'The operation is retired and has no success answer.',
};
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const scalarKeys = ['type', 'enum', 'const', 'minimum', 'maximum', 'minLength', 'maxLength', 'pattern', 'allOf', 'anyOf'];
const annotationKeys = ['description', 'format', 'default', 'example'];
const scalarTypes = ['string', 'integer', 'number', 'boolean', 'null'];

/** Keep only what request validation uses. Anything else in a parameter schema stops generation. */
function scalarSchema(schema, depth = 0) {
  assert.ok(record(schema) && depth <= 4, 'operations_parameter_schema');
  const result = {};
  for (const [key, value] of Object.entries(schema)) {
    if (annotationKeys.includes(key)) continue;
    assert.ok(scalarKeys.includes(key), `operations_parameter_keyword:${key}`);
    if (key === 'allOf' || key === 'anyOf') {
      assert.ok(Array.isArray(value) && value.length > 0, 'operations_parameter_composition');
      result[key] = value.map(part => scalarSchema(part, depth + 1));
    } else if (key === 'type') {
      const types = Array.isArray(value) ? value : [value];
      assert.ok(types.length > 0 && types.every(type => scalarTypes.includes(type)), 'operations_parameter_type');
      result[key] = value;
    } else if (key === 'enum') {
      assert.ok(Array.isArray(value) && value.length > 0 && value.every(item => ['string', 'number', 'boolean'].includes(typeof item)), 'operations_parameter_enum');
      result[key] = value;
    } else if (key === 'pattern') {
      assert.equal(typeof value, 'string');
      new RegExp(value);
      result[key] = value;
    } else {
      assert.ok(key === 'const' ? ['string', 'number', 'boolean'].includes(typeof value) : Number.isSafeInteger(value), 'operations_parameter_bound');
      result[key] = value;
    }
  }
  return result;
}

function pagination(mark) {
  if (mark === undefined) return undefined;
  assert.ok(record(mark) && ['cursor', 'after', 'limit', 'none'].includes(mark.style) && typeof mark.items_field === 'string', 'operations_pagination_mark');
  assert.ok(Object.entries(mark).every(([key, value]) => key === 'carry'
    ? Array.isArray(value) && value.every(item => typeof item === 'string')
    : ['style', 'cursor_param', 'next_cursor_field', 'has_more_field', 'items_field', 'limit_param'].includes(key) && typeof value === 'string'), 'operations_pagination_mark');
  if (mark.style === 'cursor') assert.ok(mark.cursor_param && mark.next_cursor_field && mark.has_more_field, 'operations_cursor_mark');
  return mark;
}

/** The runtime sends a JSON object or nothing. A body that can be anything else stops generation. */
function objectBody(document, schema, depth = 0) {
  assert.ok(record(schema) && depth <= 8, 'operations_body_schema');
  if (schema.$ref) return objectBody(document, document.components.schemas[schema.$ref.slice('#/components/schemas/'.length)], depth + 1);
  const parts = schema.oneOf ?? schema.anyOf ?? schema.allOf;
  return parts ? parts.every(part => objectBody(document, part, depth + 1)) : schema.type === 'object';
}

export function planOperations(document) {
  const supported = [];
  const unsupported = [];
  for (const { method, path, item, operation } of described(document)) {
    const sdk = operation['x-bota-sdk'];
    const identity = { operationId: operation.operationId, group: sdk.group, name: sdk.method, method, path };
    const parameters = [...(item.parameters ?? []), ...(operation.parameters ?? [])];
    assert.ok(parameters.every(p => record(p) && !p.$ref && typeof p.name === 'string' && ['path', 'query', 'header'].includes(p.in)), `operations_parameter:${path}`);
    assert.equal(new Set(parameters.map(p => `${p.in}:${p.name}`)).size, parameters.length, 'operations_parameter_override');
    const placeholders = [...path.matchAll(/\{([^}]+)\}/g)].map(match => match[1]);
    assert.deepEqual(parameters.filter(p => p.in === 'path').map(p => p.name).sort(), [...placeholders].sort(), `operations_path_parameters:${path}`);
    const request = operation.requestBody;
    assert.ok(request === undefined || record(request) && !request.$ref && record(request.content), 'operations_request_body');
    const success = Object.entries(operation.responses).filter(([status]) => /^2[0-9][0-9]$/.test(status));
    assert.ok(Object.keys(operation.responses).every(status => /^[2345][0-9][0-9]$/.test(status) && !/^3/.test(status)), `operations_response_status:${path}`);
    assert.ok(success.every(([, response]) => record(response) && !response.$ref), 'operations_success_reference');
    const media = success.flatMap(([, response]) => Object.keys(response.content ?? {}));
    let reason;
    if (!success.length) reason = 'no_success_response';
    else if (media.includes('text/event-stream')) reason = 'streamed_answer';
    else if (request && Object.keys(request.content).join() !== 'application/json') reason = 'binary_request_body';
    else if (media.some(type => type !== 'application/json')) reason = 'binary_response_body';
    else if (parameters.some(p => p.in === 'header')) reason = 'request_headers';
    if (reason) { unsupported.push({ ...identity, reason }); continue; }
    assert.ok(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method), 'operations_method');
    assert.ok(method !== 'GET' || !request, 'operations_get_with_body');
    assert.ok(!request || objectBody(document, request.content['application/json'].schema), `operations_body_object:${path}`);
    const mark = pagination(operation['x-bota-pagination']);
    assert.ok(!mark || method === 'GET', 'operations_pagination_method');
    const retry = certifiedReads.includes(operation.operationId);
    assert.ok(!retry || method === 'GET', 'operations_retry_admission');
    supported.push({
      ...identity,
      parameters: parameters.map(p => {
        assert.ok(p.in !== 'path' || p.required === true, 'operations_path_required');
        return { in: p.in, name: p.name, required: p.required === true, schema: scalarSchema(p.schema) };
      }),
      body: !request ? 'none' : request.required === true ? 'required' : 'optional',
      success: Object.fromEntries(success.map(([status, response]) => {
        const types = Object.keys(response.content ?? {});
        assert.ok(types.length <= 1, 'operations_success_media');
        return [status, types.length ? 'json' : 'empty'];
      })),
      retry,
      ...(mark ? { pagination: mark } : {}),
      ...(needsDeviceSoftware.includes(operation.operationId) ? { note: deviceSoftwareNote } : {}),
    });
    // Automatic paging needs an optional string cursor in the query and one JSON answer.
    if (mark?.style === 'cursor') {
      const entry = supported.at(-1);
      assert.ok(entry.parameters.some(p => p.in === 'query' && p.name === mark.cursor_param && !p.required && p.schema.type === 'string') &&
        Object.keys(entry.success).join() === '200' && entry.success[200] === 'json', 'operations_cursor_parameter');
    }
  }
  assert.deepEqual(supported.filter(entry => entry.retry).map(entry => entry.operationId).sort(), [...certifiedReads].sort(), 'operations_certified_reads');
  assert.deepEqual(supported.filter(entry => entry.note).map(entry => entry.operationId).sort(), [...needsDeviceSoftware].sort(), 'operations_device_software');
  return { supported, unsupported };
}

export async function verifyOperations() {
  const { pin, document } = await verifyPin();
  const expected = json({ version: 1, descriptionSha256: pin.sha256, ...planOperations(document) });
  return { pin, document, expected, table: JSON.parse(expected) };
}

const camel = name => name.replace(/_([a-z0-9])/g, (_, letter) => letter.toUpperCase());

/** The same table for people: every customer operation, its method name in each client, or why it has none. */
export function renderOperations(table) {
  const call = entry => `\`${entry.method} ${entry.path}\``;
  const python = entry => `${entry.group}.${entry.name}`;
  const typescript = entry => python(entry).split('.').map(camel).join('.');
  const go = entry => python(entry).split('.').map(goName).join('.');
  const java = entry => entry.group.split('.').map(part => `${javaName(part)}().`).join('') + javaName(entry.name);
  const dotnet = entry => `${python(entry).split('.').map(pascal).join('.')}Async`;
  const paging = entry => entry.pagination?.style !== 'cursor' ? ''
    : [...new Set([`${camel(entry.name)}Pages`, `${entry.name}_pages`, `${goName(entry.name)}Pages`, `${javaName(entry.name)}Pages`, `${pascal(entry.name)}PagesAsync`])].map(name => `\`${name}\``).join(', ');
  return `# Customer operations

Generated by \`node contract/operations.mjs\` from the pinned description. Do not edit.

The pinned description has ${table.supported.length + table.unsupported.length} customer operations. Every client has a method for
${table.supported.length} of them and leaves out ${table.unsupported.length}.

## Operations with a method

Each method is on the client object, for example \`client.endUsers.list()\` in TypeScript,
\`client.end_users.list()\` in Python, \`client.EndUsers.List(ctx, nil)\` in Go, \`client.endUsers().list()\` in Java
and \`client.EndUsers.ListAsync()\` in .NET. The Go, Java and .NET clients are not released yet. Only the operations marked
"yes" under Retried are sent again after a failure that may be temporary. Every other operation is sent once.

| Operation | TypeScript | Python | Go | Java | .NET | Retried | Paging methods | Note |
|---|---|---|---|---|---|---|---|---|
${table.supported.map(entry => `| ${call(entry)} | \`${typescript(entry)}\` | \`${python(entry)}\` | \`${go(entry)}\` | \`${java(entry)}\` | \`${dotnet(entry)}\` | ${entry.retry ? 'yes' : 'no'} | ${paging(entry)} | ${entry.note ?? ''} |`).join('\n')}

## Operations without a method

| Operation | Name in the description | Why |
|---|---|---|
${table.unsupported.map(entry => `| ${call(entry)} | \`${python(entry)}\` | ${reasons[entry.reason]} |`).join('\n')}
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { document, expected, table } = await verifyOperations();
  const check = process.argv.includes('--check');
  for (const [name, text] of [['operations.json', expected], ['cases.json', casesText(planCases(table))],
    ['samples.json', samplesText(planSamples(document, table))], ['OPERATIONS.md', renderOperations(table)]]) {
    const target = new URL(`./${name}`, import.meta.url);
    if (check) assert.equal(await readFile(target, 'utf8'), text, `operations_drift:${name}`);
    else await writeFile(target, text);
  }
  console.log(`${process.argv.includes('--check') ? 'Verified' : 'Wrote'} the operation table: ${table.supported.length} generated, ${table.unsupported.length} left out`);
}

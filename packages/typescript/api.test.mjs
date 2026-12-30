import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inspect } from 'node:util';
import test from 'node:test';
import { clientNames, renderApiClient } from './api-generation.mjs';
import { digest } from './project.mjs';

const { BotaApiClient, BotaMutationError, BotaApiError, createReadPrototype } = await import('./index.ts');
const read = async name => readFile(new URL(name, import.meta.url), 'utf8');
const table = JSON.parse(await read('../../contract/operations.json'));
const packaged = JSON.parse(await read('./generated/api-operations.json'));
const names = clientNames(table.supported);
const key = 'synthetic_grouped_client_key';
const answer = { id: 'opaque', exact: '9223372036854775807', nullable: null, extra: { retained: true } };
const candidates = ['opaque/?#value*~', '2026-01-02T03:04:05Z', '12', '01234567-89ab-cdef-0123-456789abcdef', 1, 1.5, true];

// An independent reading of the bounded parameter subset, used only to choose sample values.
function matches(schema, value) {
  const types = schema.type === undefined ? undefined : [schema.type].flat();
  const kind = Number.isInteger(value) ? ['integer', 'number'] : [typeof value];
  if (types && !types.some(type => kind.includes(type))) return false;
  if (schema.enum && !schema.enum.includes(value)) return false;
  if (typeof value === 'string' && (value.length < (schema.minLength ?? 0) || value.length > (schema.maxLength ?? Infinity) ||
    schema.pattern && !new RegExp(schema.pattern).test(value))) return false;
  if (typeof value === 'number' && (value < (schema.minimum ?? -Infinity) || value > (schema.maximum ?? Infinity))) return false;
  return (schema.allOf ?? []).every(part => matches(part, value)) && (!schema.anyOf || schema.anyOf.some(part => matches(part, value)));
}
function sample(schema) {
  const value = [...(schema.enum ?? []), ...candidates].find(item => matches(schema, item));
  assert.notEqual(value, undefined, `no sample for ${JSON.stringify(schema)}`);
  return value;
}
function input(entry, everything = true) {
  const result = {};
  for (const parameter of entry.parameters) {
    if (!everything && !parameter.required) continue;
    (result[parameter.in] ??= {})[parameter.name] = sample(parameter.schema);
  }
  if (entry.body === 'required' || everything && entry.body === 'optional') result.body = { synthetic: ['body', 1, null], nested: { kept: true } };
  return result;
}
const method = (client, operationId) => {
  const parts = names[operationId].split('.');
  const owner = parts.slice(0, -1).reduce((value, part) => value[part], client);
  return owner[parts.at(-1)].bind(owner);
};
const response = (entry, status = Number(Object.keys(entry.success)[0])) => entry.success[status] === 'empty'
  ? new Response(null, { status }) : new Response(JSON.stringify(answer), { status, headers: { 'content-type': 'application/json', 'x-request-id': 'req_grouped' } });
const unavailable = () => new Response(JSON.stringify({ error: { code: 'provider_unavailable', message: key } }),
  { status: 503, headers: { 'content-type': 'application/json' } });

test('the packaged table is the contract table, and every supported operation has one grouped method', async () => {
  assert.deepEqual(packaged, { descriptionSha256: table.descriptionSha256, operations: table.supported });
  assert.equal(table.supported.length, 121); assert.equal(table.unsupported.length, 11);
  assert.equal(new Set(Object.values(names)).size, 121);
  const rendered = renderApiClient(table.supported);
  const provenance = JSON.parse(await read('./generated/api-provenance.json'));
  assert.equal(provenance.operationCount, 121); assert.equal(provenance.unsupportedOperationCount, 11);
  assert.equal(provenance.description.sha256, table.descriptionSha256);
  for (const [property, file] of Object.entries({ schemaSha256: 'api-schema.d.ts', operationsSha256: 'api-operations.json', clientSourceSha256: 'api-client.ts' })) {
    assert.equal(provenance[property], digest(await read(`./generated/${file}`)), property);
  }
  const client = new BotaApiClient({ credentials: key, fetch: async () => assert.fail('unexpected transport') });
  assert.deepEqual(Object.keys(client), []); assert.equal(JSON.stringify(client), '{}');
  assert.ok(!inspect(client, { depth: 8, showHidden: true }).includes(key));
  for (const group of rendered.groups) assert.equal(typeof client[group], 'object', group);
  for (const entry of table.supported) assert.equal(typeof method(client, entry.operationId), 'function', names[entry.operationId]);
  const factory = createReadPrototype({ credentials: key, fetch: async () => assert.fail('unexpected transport') });
  for (const entry of table.unsupported) {
    const parts = [...entry.group.split('.'), entry.name].map(part => part.replace(/_([a-z0-9])/g, (_, letter) => letter.toUpperCase()));
    assert.equal(parts.reduce((value, part) => value?.[part], client), undefined, `${entry.group}.${entry.name}`);
    await assert.rejects(factory.call(entry.operationId, {}), { name: 'BotaApiError', kind: 'invalid_input' });
  }
  for (const name of ['constructor', '__proto__', 'toString', 'missing']) await assert.rejects(factory.call(name), { kind: 'invalid_input' });
});

test('each grouped method sends its exact operation once, with JSON only where a body is given', async () => {
  const calls = [];
  const client = new BotaApiClient({ baseUrl: 'https://custom.example/api/v1', credentials: key, maxRetries: 2,
    fetch: async (url, init) => { calls.push({ url: new URL(url), init }); return response(table.supported.find(entry => entry.operationId === calls.current)); } });
  for (const entry of table.supported) {
    for (const everything of [true, false]) {
      const supplied = input(entry, everything);
      calls.length = 0; calls.current = entry.operationId;
      const result = await method(client, entry.operationId)(Object.keys(supplied).length ? supplied : undefined);
      assert.equal(calls.length, 1, entry.operationId);
      const [{ url, init }] = calls;
      let route = entry.path;
      for (const [name, value] of Object.entries(supplied.path ?? {})) route = route.replace(`{${name}}`, encodeURIComponent(String(value)));
      assert.equal(url.origin, 'https://custom.example'); assert.equal(url.pathname, `/api/v1${route}`, entry.operationId);
      assert.deepEqual(Object.fromEntries(url.searchParams), Object.fromEntries(Object.entries(supplied.query ?? {}).map(([name, value]) => [name, String(value)])));
      assert.equal(init.method, entry.method); assert.equal(init.redirect, 'manual'); assert.equal(init.credentials, 'omit');
      assert.deepEqual(Object.keys(init.headers).sort(), ['Accept', 'Authorization', ...(supplied.body ? ['Content-Type'] : [])]);
      assert.equal(init.headers.Authorization, `Bearer ${key}`);
      assert.equal(init.body, supplied.body ? JSON.stringify(supplied.body) : undefined);
      const status = Number(Object.keys(entry.success)[0]);
      assert.equal(result.status, status);
      assert.deepEqual(result.data, entry.success[status] === 'empty' ? undefined : answer);
      if (entry.success[status] === 'json') assert.equal(result.headers['x-request-id'], 'req_grouped');
    }
  }
});

test('only the eleven certified reads are retried; every other operation gets one attempt', async () => {
  let count = 0;
  const client = new BotaApiClient({ credentials: key, maxRetries: 1, fetch: async () => { count++; return unavailable(); } });
  const retried = table.supported.filter(entry => entry.retry);
  assert.equal(retried.length, 11); assert.ok(retried.every(entry => entry.method === 'GET'));
  await Promise.all(retried.map(async entry => {
    let own = 0;
    const one = new BotaApiClient({ credentials: key, fetch: async () => { own++; return unavailable(); } });
    await assert.rejects(method(one, entry.operationId)(input(entry), { maxRetries: 1 }), { name: 'BotaApiError', kind: 'http', status: 503 });
    assert.equal(own, 2, entry.operationId);
    await assert.rejects(method(one, entry.operationId)(input(entry), { maxRetries: 0 }), { status: 503 });
    assert.equal(own, 3, entry.operationId);
  }));
  for (const entry of table.supported.filter(entry => !entry.retry)) {
    count = 0;
    const write = entry.method !== 'GET';
    await assert.rejects(method(client, entry.operationId)(input(entry)), error => {
      assert.equal(error instanceof BotaMutationError, write, entry.operationId);
      assert.ok(error instanceof BotaApiError); assert.equal(error.kind, 'http'); assert.equal(error.status, 503);
      assert.equal(error.requestOutcome, write ? 'unknown' : undefined);
      assert.equal(error.body.error.message, '[REDACTED]'); assert.ok(!JSON.stringify(error).includes(key));
      return true;
    });
    assert.equal(count, 1, entry.operationId);
    await assert.rejects(method(client, entry.operationId)(input(entry), { maxRetries: 1 }), error => {
      assert.equal(error.kind, 'invalid_input'); assert.equal(error.requestOutcome, write ? 'not_submitted' : undefined); return true;
    });
    assert.equal(count, 1, entry.operationId);
    assert.equal((await method(new BotaApiClient({ credentials: key, fetch: async () => response(entry) }), entry.operationId)(input(entry), { maxRetries: 0 })).status,
      Number(Object.keys(entry.success)[0]));
  }
});

test('a write that was sent keeps an unknown outcome; one that was not sent says so', async () => {
  let count = 0;
  const lost = new BotaApiClient({ credentials: key, maxRetries: 2, fetch: async () => { count++; throw Error('synthetic lost response'); } });
  await assert.rejects(lost.endUsers.delete({ path: { id: 'eu_opaque' } }), { name: 'BotaMutationError', kind: 'transport', requestOutcome: 'unknown' });
  await assert.rejects(lost.recordings.create({ body: {} }), { name: 'BotaMutationError', kind: 'transport', requestOutcome: 'unknown' });
  assert.equal(count, 2);
  for (const attempt of [
    () => lost.endUsers.update({ path: { id: 'eu_opaque' } }), () => lost.endUsers.delete({ path: { id: 'eu_opaque' }, body: {} }),
    () => lost.endUsers.create({ body: [] }), () => lost.endUsers.create({ body: { cyclic: null, big: 2 ** 60 } }),
    () => lost.endUsers.delete({ path: { id: '..' } }), () => lost.endUsers.delete({ path: { id: 'eu', extra: 'x' } }),
    () => lost.endUsers.delete({ path: { id: 'eu_opaque' }, header: {} }), () => lost.endUsers.delete({ path: { id: 'eu_opaque' } }, { idempotencyKey: 'x' }),
    () => lost.endUsers.delete(new Proxy({ path: { id: 'eu_opaque' } }, {})),
  ]) await assert.rejects(attempt(), { name: 'BotaMutationError', kind: 'invalid_input', requestOutcome: 'not_submitted' });
  const cancelled = new AbortController(); cancelled.abort();
  await assert.rejects(lost.endUsers.delete({ path: { id: 'eu_opaque' } }, { signal: cancelled.signal }), { kind: 'aborted', requestOutcome: 'not_submitted' });
  await assert.rejects(lost.endUsers.list(undefined, { signal: cancelled.signal }), { name: 'BotaApiError', kind: 'aborted' });
  assert.equal(count, 2);
  const credentials = new BotaApiClient({ credentials: () => { throw Error(key); }, fetch: async () => assert.fail('unexpected transport') });
  await assert.rejects(credentials.endUsers.delete({ path: { id: 'eu_opaque' } }), { kind: 'credentials', requestOutcome: 'not_submitted' });
});

test('only declared success answers are accepted, and an empty one carries no data', async () => {
  const answering = (status, body = JSON.stringify(answer)) => new BotaApiClient({ credentials: key,
    fetch: async () => new Response(body, { status, ...(body === null ? {} : { headers: { 'content-type': 'application/json' } }) }) });
  const several = table.supported.filter(entry => Object.keys(entry.success).length > 1);
  assert.equal(several.length, 3);
  for (const entry of several) {
    for (const status of Object.keys(entry.success)) assert.equal((await method(answering(Number(status)), entry.operationId)(input(entry))).status, Number(status));
    await assert.rejects(method(answering(201), entry.operationId)(input(entry)), { kind: 'invalid_response', status: 201, requestOutcome: 'unknown' });
  }
  const removed = await answering(204, null).endUsers.delete({ path: { id: 'eu_opaque' } });
  assert.equal(removed.status, 204); assert.equal(removed.data, undefined); assert.ok(Object.hasOwn(removed, 'data'));
  await assert.rejects(answering(200).endUsers.delete({ path: { id: 'eu_opaque' } }), { kind: 'invalid_response', status: 200 });
  await assert.rejects(answering(204, null).endUsers.get({ path: { id: 'eu_opaque' } }), { name: 'BotaApiError', kind: 'invalid_response', status: 204 });
  await assert.rejects(answering(201).endUsers.get({ path: { id: 'eu_opaque' } }), { kind: 'invalid_response', status: 201 });
  await assert.rejects(new BotaApiClient({ credentials: key, fetch: async () => new Response('<html>', { status: 201, headers: { 'content-type': 'text/html' } }) })
    .endUsers.create({ body: {} }), { kind: 'invalid_response', requestOutcome: 'unknown' });
  await assert.rejects(new BotaApiClient({ credentials: key, fetch: async () => new Response(null, { status: 302, headers: { location: 'https://elsewhere.example/' } }) })
    .endUsers.create({ body: {} }), { kind: 'redirect', requestOutcome: 'unknown' });
});

test('path and query values are checked against the pinned parameters before anything is sent', async () => {
  const calls = [];
  const client = new BotaApiClient({ credentials: key, fetch: async url => { calls.push(new URL(url));
    return new Response(JSON.stringify(answer), { headers: { 'content-type': 'application/json' } }); } });
  await client.recordings.getChunkUploadUrl({ path: { id: 'rec/opaque', chunk_number: 7 } });
  assert.equal(calls.at(-1).pathname, '/v1/recordings/rec%2Fopaque/chunks/7/upload-url');
  const typed = table.supported.flatMap(entry => entry.parameters.filter(parameter => ['boolean', 'number'].includes(parameter.schema.type))
    .map(parameter => [entry, parameter]));
  assert.ok(typed.some(([, parameter]) => parameter.schema.type === 'boolean') && typed.some(([, parameter]) => parameter.schema.type === 'number'));
  for (const [entry, parameter] of typed) {
    const value = parameter.schema.type === 'boolean' ? false : 0.25;
    const required = input(entry, false);
    await method(client, entry.operationId)({ ...required, query: { ...required.query, [parameter.name]: value } });
    assert.equal(calls.at(-1).searchParams.get(parameter.name), String(value));
    for (const wrong of ['false', null, [1], {}, NaN, Infinity]) {
      await assert.rejects(method(client, entry.operationId)({ ...required, query: { ...required.query, [parameter.name]: wrong } }), { kind: 'invalid_input' });
    }
  }
  const sent = calls.length;
  for (const wrong of [{ path: { id: 'rec', chunk_number: 0 } }, { path: { id: 'rec', chunk_number: 1.5 } }, { path: { id: 'rec', chunk_number: '1' } },
    { path: { id: 'rec' } }, { path: { id: '', chunk_number: 1 } }, { path: { id: '\ud800', chunk_number: 1 } },
    { path: { id: 'rec', chunk_number: 1 }, query: { limit: 1 } }, { path: { id: 'rec', chunk_number: 1 }, cookie: {} }]) {
    await assert.rejects(client.recordings.getChunkUploadUrl(wrong), { kind: 'invalid_input', requestOutcome: 'not_submitted' });
  }
  for (const wrong of [{ query: { limit: 0 } }, { query: { limit: 101 } }, { query: { limit: '1' } }, { query: { unknown: 'x' } }, { path: { id: 'x' } }, { body: {} }, 'text', []]) {
    await assert.rejects(client.devices.list(wrong), { name: 'BotaApiError', kind: 'invalid_input' });
  }
  assert.equal(calls.length, sent);
});

// The shared cases: the same file is run by every client. Option names are the only translation.
const cases = JSON.parse(await read('../../contract/cases.json'));
const options = given => given && Object.fromEntries(Object.entries(given).map(([name, value]) =>
  [name.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
const served = body => new Response(body === undefined ? null : JSON.stringify(body), body === undefined ? {} : { headers: { 'content-type': 'application/json' } });

test('the shared call cases: what each operation sends, refuses and accepts', async () => {
  assert.equal(cases.descriptionSha256, table.descriptionSha256);
  assert.deepEqual(new Set(cases.calls.map(item => item.operationId)), new Set(table.supported.map(entry => entry.operationId)));
  const run = async (item, index) => {
    const label = `call case ${index}: ${JSON.stringify(item).slice(0, 300)}`;
    const sent = [];
    const client = new BotaApiClient({ credentials: key, fetch: async (url, init) => {
      sent.push({ url: String(url), init });
      return new Response(item.reply.body === undefined ? null : JSON.stringify(cases.bodies[item.reply.body]),
        { status: item.reply.status, ...(item.reply.body === undefined ? {} : { headers: { 'content-type': 'application/json' } }) });
    } });
    let outcome;
    try { const result = await method(client, item.operationId)(item.input, options(item.options)); outcome = { result: { status: result.status, data: result.data } }; }
    catch (error) {
      assert.ok(error instanceof BotaApiError, label);
      outcome = { error: { kind: error.kind, ...(error.status === undefined ? {} : { status: error.status }),
        ...(error instanceof BotaMutationError ? { outcome: error.requestOutcome } : {}) } };
    }
    assert.equal(sent.length, item.sends, label);
    if (item.error) assert.deepEqual(outcome, { error: item.error }, label);
    else assert.deepEqual(outcome, { result: { status: item.result.status, data: cases.bodies[item.result.data] } }, label);
    if (!item.sent) return;
    assert.equal(sent[0].url, item.sent.url, label); assert.equal(sent[0].init.method, item.sent.method, label);
    assert.deepEqual(sent[0].init.body === undefined ? undefined : JSON.parse(sent[0].init.body), item.sent.body, label);
    assert.equal('Content-Type' in sent[0].init.headers, item.sent.body !== undefined, label);
  };
  // A case that is sent again waits between attempts, so those run side by side.
  for (const [index, item] of cases.calls.entries()) if (item.sends < 2) await run(item, index);
  await Promise.all(cases.calls.map((item, index) => item.sends < 2 ? undefined : run(item, index)));
});

test('the shared paging cases: every page that is sent, and where paging stops', async () => {
  assert.deepEqual(new Set(cases.pages.map(item => item.operationId)),
    new Set(table.supported.filter(entry => entry.pagination?.style === 'cursor').map(entry => entry.operationId)));
  for (const [index, item] of cases.pages.entries()) {
    const label = `paging case ${index}: ${JSON.stringify(item).slice(0, 300)}`;
    const urls = [];
    const client = new BotaApiClient({ credentials: key, fetch: async url => { urls.push(String(url)); return served(item.replies[Math.min(urls.length, item.replies.length) - 1]); } });
    const yielded = [];
    let failed;
    try { for await (const page of pager(client, item.operationId)(item.input, options(item.options))) yielded.push(page); }
    catch (error) { assert.ok(error instanceof BotaApiError, label); failed = error.kind; }
    assert.equal(failed, item.error, label);
    assert.deepEqual(yielded, item.replies.slice(0, item.yielded), label);
    assert.equal(urls.length, item.sends, label);
    if (item.urls) assert.deepEqual(urls, item.urls, label);
  }
});

const drain = async iterable => { const seen = []; for await (const page of iterable) seen.push(page); return seen; };
const pager = (client, operationId) => {
  const parts = `${names[operationId]}Pages`.split('.');
  const owner = parts.slice(0, -1).reduce((value, part) => value[part], client);
  return owner[parts.at(-1)]?.bind(owner);
};

test('a list marked with a cursor pages by its mark, and no other operation has a paging method', async () => {
  const paged = table.supported.filter(entry => entry.pagination?.style === 'cursor');
  assert.equal(paged.length, 8);
  const factory = createReadPrototype({ credentials: key, fetch: async () => assert.fail('unexpected transport') });
  for (const entry of table.supported.filter(item => !paged.includes(item))) {
    assert.equal(pager(new BotaApiClient({ credentials: key }), entry.operationId), undefined, entry.operationId);
    await assert.rejects(drain(factory.callPages(entry.operationId, input(entry, false))), { name: 'BotaApiError', kind: 'invalid_input' });
  }
  for (const name of ['postAskSessions', 'missing', 'constructor']) await assert.rejects(drain(factory.callPages(name)), { kind: 'invalid_input' });
  for (const entry of paged) {
    const mark = entry.pagination;
    const answers = [{ [mark.items_field]: [1, 2], [mark.has_more_field]: true, [mark.next_cursor_field]: 'second page/?', extra: 'kept' },
      { [mark.items_field]: [3], [mark.has_more_field]: true, [mark.next_cursor_field]: 'third' }, { [mark.items_field]: [], [mark.has_more_field]: false }];
    const urls = [];
    const client = new BotaApiClient({ credentials: key, fetch: async (url, init) => { urls.push(new URL(url)); assert.equal(init.method, 'GET');
      return new Response(JSON.stringify(answers[urls.length - 1]), { headers: { 'content-type': 'application/json' } }); } });
    const required = input(entry, false);
    const start = { ...required, query: { ...required.query, [mark.limit_param]: 2 } };
    assert.deepEqual(await drain(pager(client, entry.operationId)(start)), answers, entry.operationId);
    assert.deepEqual(urls.map(url => url.searchParams.get(mark.cursor_param)), [null, 'second page/?', 'third']);
    assert.ok(urls.every(url => url.searchParams.get(mark.limit_param) === '2' && url.pathname === urls[0].pathname));
    assert.deepEqual(start.query, { ...required.query, [mark.limit_param]: 2 }, 'the caller input is left as given');
    // The same retry rule as a single call: only a certified list repeats a failed page.
    let sent = 0;
    const failing = new BotaApiClient({ credentials: key, fetch: async () => (++sent === 1 ? unavailable()
      : new Response(JSON.stringify(answers[2]), { headers: { 'content-type': 'application/json' } })) });
    if (entry.retry) assert.deepEqual(await drain(pager(failing, entry.operationId)(required)), [answers[2]]);
    else {
      await assert.rejects(drain(pager(failing, entry.operationId)(required)), { name: 'BotaApiError', kind: 'http', status: 503 });
      await assert.rejects(drain(pager(failing, entry.operationId)(required, { maxRetries: 1 })), { kind: 'invalid_input' });
    }
    assert.equal(sent, entry.retry ? 2 : 1, entry.operationId);
  }
});

test('paging stops with a pagination error at a bound or an unusable cursor', async () => {
  const serving = (...answers) => { let index = 0; const calls = [];
    const client = new BotaApiClient({ credentials: key, fetch: async url => { calls.push(new URL(url));
      return new Response(JSON.stringify(answers[Math.min(index++, answers.length - 1)]), { headers: { 'content-type': 'application/json' } }); } });
    return { client, calls }; };
  const more = { data: [{ id: 'a' }, { id: 'b' }], has_more: true, next_cursor: 'next' };
  for (const [answers, options, query, yielded, sent] of [
    [[{ data: [], has_more: true }], undefined, undefined, 0, 1], [[{ data: [], has_more: true, next_cursor: '' }], undefined, undefined, 0, 1],
    [[{ data: [], has_more: true, next_cursor: 7 }], undefined, undefined, 0, 1], [[{ data: {}, has_more: false }], undefined, undefined, 0, 1],
    [[{ data: [], has_more: 'no' }], undefined, undefined, 0, 1], [[[]], undefined, undefined, 0, 1],
    [[more], undefined, { cursor: 'next' }, 0, 1], [[more, more], undefined, undefined, 1, 2],
    [[more], { maxPages: 1 }, undefined, 1, 1], [[more], { maxItems: 1 }, undefined, 0, 1], [[more], { maxItems: 2 }, undefined, 1, 1],
  ]) {
    for (const list of [api => api.devices, api => api.ask.sessions]) {
      const { client, calls } = serving(...answers);
      let count = 0;
      await assert.rejects(async () => { for await (const page of list(client).listPages(query && { query }, options)) { void page; count++; } },
        { name: 'BotaApiError', kind: 'pagination' }, JSON.stringify([answers, options, query]));
      assert.equal(count, yielded); assert.equal(calls.length, sent);
    }
  }
  const { client, calls } = serving({ data: [], has_more: false });
  for (const attempt of [() => client.devices.listPages({ query: { limit: 0 } }), () => client.devices.listPages({ body: {} }),
    () => client.devices.listPages(undefined, { maxPages: 0 }), () => client.devices.listPages(undefined, { maxItems: 1.5 }),
    () => client.devices.listPages(undefined, { pageSize: 1 }), () => client.endUsers.terms.listEventsPages({})]) {
    await assert.rejects(drain(attempt()), { name: 'BotaApiError', kind: 'invalid_input' });
  }
  const cancelled = new AbortController(); cancelled.abort();
  await assert.rejects(drain(client.ask.sessions.listPages(undefined, { signal: cancelled.signal })), { kind: 'aborted' });
  assert.equal(calls.length, 0);
});

test('each first-beta name still works and sends what its grouped replacement sends', async () => {
  const calls = [];
  const client = new BotaApiClient({ credentials: key, fetch: async (url, init) => {
    calls.push({ href: String(url), method: init.method, body: init.body, headers: Object.keys(init.headers).sort() });
    return new Response(JSON.stringify(answer), { status: init.method === 'POST' ? 201 : 200, headers: { 'content-type': 'application/json' } });
  } });
  const firstBeta = [...table.supported.filter(entry => entry.retry).map(entry => entry.operationId), 'postEndUsers', 'patchEndUsersById'];
  assert.equal(firstBeta.length, 13);
  const source = await read('./generated/client.ts');
  for (const operationId of firstBeta) {
    const entry = table.supported.find(item => item.operationId === operationId);
    const supplied = input(entry);
    // A first-beta name keeps its first inputs. Only the grouped method takes a query value that came later.
    for (const name of operationId === 'getSummaries' ? ['recording_id'] : []) {
      await assert.rejects(client[operationId]({ query: { [name]: supplied.query[name] } }), { name: 'BotaApiError', kind: 'invalid_input' });
      delete supplied.query[name];
    }
    const old = await client[operationId](Object.keys(supplied).length ? supplied : undefined);
    const grouped = await method(client, operationId)(Object.keys(supplied).length ? supplied : undefined);
    assert.deepEqual(calls.at(-1), calls.at(-2), operationId); assert.deepEqual(grouped, old, operationId);
    assert.ok(source.includes(`/** @deprecated Use \`${names[operationId]}\`. This first-beta name stays for now. */\n  ${operationId}(`), operationId);
  }
  assert.equal(calls.length, 26);
});

test('the renderer refuses names that are unsafe, reserved or taken', () => {
  const entry = table.supported.find(item => item.operationId === 'getEndUsers');
  for (const change of [{ name: 'constructor' }, { name: 'toString' }, { name: 'then' }, { name: 'bad-name' }, { name: 'x\nattack' }, { name: 'List' },
    { group: 'end_users.config.deep' }, { group: '__proto__' }, { group: 'End' }, { operationId: 'bad id' }, { operationId: 'getEndUsersById' },
    { name: 'get' }, { name: 'config' }]) {
    const changed = structuredClone(table.supported); Object.assign(changed.find(item => item.operationId === 'getEndUsers'), change);
    assert.throws(() => renderApiClient(changed), JSON.stringify(change));
  }
  const taken = structuredClone(table.supported); taken.find(item => item.operationId === 'getEndUsersById').name = 'list_pages';
  assert.throws(() => renderApiClient(taken), /api_client_member_collision/);
  assert.ok(renderApiClient([entry], { getEndUsers: 'Ends a comment */ early.\nSecond line' }).client.includes('/** Ends a comment * / early. Second line. `GET /end-users` */'));
});

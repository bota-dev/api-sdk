// Shared cases for every client, derived from the operation table. A case says what one call is
// given and exactly what must be sent, refused or accepted. Each client runs all of them with its
// own test runner; a case never names a language.

const root = 'https://api.bota.dev/v1';
const special = "a b/?#&=+*~'()!%é😀";
const candidates = [special, 'opaque', '2026-01-02T03:04:05Z', '12', '01234567-89ab-cdef-0123-456789abcdef', 1.5, 1, true];
const body = { synthetic: ['body', 1, null], nested: { kept: true } };
// Answer bodies, named once. A case refers to one by name.
const bodies = { answer: { id: 'opaque', exact: '9223372036854775807', nullable: null, extra: { retained: true } },
  failure: { error: { code: 'synthetic_failure', message: 'synthetic' } } };
// Values offered to every parameter. One that its schema does not allow must be refused.
const offered = ['', 'x', 'not-in-the-set', '1', 'true', 0, -1, 1.5, 0.000001, 1e-7, 123456.789, 100, 101, 1000, 1001, 4294967295, 4294967296,
  Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER + 1, 1e21, true, false, null, [1], {}];

/** An independent reading of the bounded parameter subset. It picks values; it is not a runtime. */
export function allows(schema, value) {
  if (!['string', 'number', 'boolean'].includes(typeof value)) return false;
  if (typeof value === 'number' && Math.abs(value) > Number.MAX_SAFE_INTEGER) return false;
  const kinds = typeof value === 'number' ? (Number.isInteger(value) ? ['integer', 'number'] : ['number']) : [typeof value];
  if (schema.type !== undefined && ![schema.type].flat().some(type => kinds.includes(type))) return false;
  if (schema.enum && !schema.enum.includes(value) || 'const' in schema && schema.const !== value) return false;
  if (typeof value === 'string' && (value.length < (schema.minLength ?? 0) || value.length > (schema.maxLength ?? Infinity) ||
    schema.pattern !== undefined && !new RegExp(schema.pattern).test(value))) return false;
  if (typeof value === 'number' && (value < (schema.minimum ?? -Infinity) || value > (schema.maximum ?? Infinity))) return false;
  return (schema.allOf ?? []).every(part => allows(part, value)) && (!schema.anyOf || schema.anyOf.some(part => allows(part, value)));
}
const sendable = (parameter, value) => allows(parameter.schema, value) && !(parameter.in === 'path' && ['', '.', '..'].includes(String(value)));

function sample(parameter) {
  const value = [...(parameter.schema.enum ?? []), ...candidates].find(item => sendable(parameter, item));
  if (value === undefined) throw Error(`cases_no_sample:${parameter.name}`);
  return value;
}
function input(entry, everything) {
  const result = {};
  for (const parameter of entry.parameters) {
    if (everything || parameter.required) (result[parameter.in] ??= {})[parameter.name] = sample(parameter);
  }
  if (entry.body === 'required' || everything && entry.body === 'optional') result.body = body;
  return result;
}
/** The exact request line: percent-encoded path values, and a query as a URL form serializes it. */
function url(entry, supplied) {
  let route = entry.path;
  const search = new URLSearchParams();
  for (const parameter of entry.parameters) {
    const value = supplied[parameter.in]?.[parameter.name];
    if (value === undefined) continue;
    if (parameter.in === 'path') route = route.replace(`{${parameter.name}}`, encodeURIComponent(String(value)));
    else search.set(parameter.name, String(value));
  }
  return `${root}${route}${search.size ? `?${search}` : ''}`;
}
const reply = (entry, status) => entry.success[status] === 'empty' ? { status: Number(status) } : { status: Number(status), body: 'answer' };
const result = (entry, status) => entry.success[status] === 'empty' ? { status: Number(status) } : { status: Number(status), data: 'answer' };
const withValue = (supplied, parameter, value) => ({ ...supplied, [parameter.in]: { ...supplied[parameter.in], [parameter.name]: value } });

export function planCases(table) {
  const calls = [];
  const pages = [];
  const seen = new Set();
  for (const entry of table.supported) {
    const operationId = entry.operationId;
    const write = entry.method !== 'GET';
    // A certified read is retried unless the call says otherwise, so every case states it.
    const once = entry.retry ? { options: { max_retries: 0 } } : {};
    const refused = { sends: 0, error: { kind: 'invalid_input', ...(write ? { outcome: 'not_submitted' } : {}) } };
    const [first, ...others] = Object.keys(entry.success);
    const needed = input(entry, false);
    const everything = input(entry, true);
    const sent = supplied => ({ method: entry.method, url: url(entry, supplied), ...(supplied.body ? { body: supplied.body } : {}) });
    const accepted = (supplied, status = first) => calls.push({ operationId, input: supplied, ...once, reply: reply(entry, status),
      sends: 1, sent: sent(supplied), result: result(entry, status) });
    const refuse = (supplied, options) => calls.push({ operationId, input: supplied, ...(options ? { options } : once), ...refused });

    // What is sent: once with everything the operation takes, once with only what it requires.
    accepted(everything);
    if (JSON.stringify(needed) !== JSON.stringify(everything)) accepted(needed);
    for (const status of others) accepted(needed, status);

    // What is refused before anything is sent.
    if (entry.body === 'required' || entry.parameters.some(parameter => parameter.required)) refuse({});
    if (entry.body === 'required') refuse({ ...needed, body: undefined });
    if (entry.body === 'none') refuse({ ...needed, body: {} });
    else refuse({ ...needed, body: [] });
    refuse({ ...needed, query: { ...needed.query, not_declared: 'x' } });
    refuse({ ...needed, header: {} });
    refuse(needed, { not_an_option: 1 });
    if (!entry.retry) refuse(needed, { max_retries: 1 });
    if (write) refuse(needed, { idempotency_key: 'synthetic' });

    // Every distinct parameter schema: each offered value is either sent exactly or refused.
    for (const parameter of entry.parameters) {
      const kind = JSON.stringify([parameter.in, parameter.schema]);
      if (seen.has(kind)) continue;
      seen.add(kind);
      const values = [...offered, ...(parameter.schema.enum ?? []), ...(parameter.in === 'path' ? ['.', '..'] : []),
        ...(typeof parameter.schema.maxLength === 'number' ? ['m'.repeat(parameter.schema.maxLength), 'm'.repeat(parameter.schema.maxLength + 1)] : [])];
      for (const value of values) {
        if (sendable(parameter, value)) accepted(withValue(needed, parameter, value));
        else refuse(withValue(needed, parameter, value));
      }
    }

    // What is accepted: only a declared success answer; a failure is reported once.
    const undeclared = ['201', '200'].find(status => !(status in entry.success));
    const unknown = write ? { outcome: 'unknown' } : {};
    calls.push({ operationId, input: needed, ...once, reply: { status: Number(undeclared), body: 'answer' }, sends: 1,
      error: { kind: 'invalid_response', status: Number(undeclared), ...unknown } });
    if (!('204' in entry.success)) calls.push({ operationId, input: needed, ...once, reply: { status: 204 }, sends: 1,
      error: { kind: 'invalid_response', status: 204, ...unknown } });
    for (const status of [404, 503]) {
      calls.push({ operationId, input: needed, ...once, reply: { status, body: 'failure' }, sends: 1, error: { kind: 'http', status, ...unknown } });
    }
    // Only a certified read is sent again, and only when the failure may be temporary.
    if (entry.retry) {
      calls.push({ operationId, input: needed, options: { max_retries: 1 }, reply: { status: 503, body: 'failure' }, sends: 2, error: { kind: 'http', status: 503 } });
      calls.push({ operationId, input: needed, options: { max_retries: 1 }, reply: { status: 404, body: 'failure' }, sends: 1, error: { kind: 'http', status: 404 } });
    }

    // Paging, only where the description marks a cursor.
    const mark = entry.pagination;
    if (mark?.style !== 'cursor') continue;
    const page = (items, next) => ({ [mark.items_field]: items, [mark.has_more_field]: next !== undefined,
      ...(next === undefined ? {} : { [mark.next_cursor_field]: next }) });
    const start = { ...needed, query: { ...needed.query, [mark.limit_param]: 2 } };
    const at = (supplied, cursor) => url(entry, cursor === undefined ? supplied : { ...supplied, query: { ...supplied.query, [mark.cursor_param]: cursor } });
    const more = page([{ id: 'a' }, { id: 'b' }], 'next');
    const stop = (replies, options, cursor, yielded, sends) => pages.push({ operationId,
      input: cursor === undefined ? needed : { ...needed, query: { ...needed.query, [mark.cursor_param]: cursor } }, ...(options ? { options } : {}),
      replies, yielded, sends, error: 'pagination' });
    pages.push({ operationId, input: start, replies: [{ ...page([1, 2], special), extra: 'kept' }, page([3], 'third'), page([])],
      urls: [at(start), at(start, special), at(start, 'third')], yielded: 3, sends: 3 });
    stop([{ ...page([]), [mark.has_more_field]: true }], undefined, undefined, 0, 1);
    stop([page([], '')], undefined, undefined, 0, 1);
    stop([{ ...page([], 'x'), [mark.next_cursor_field]: 7 }], undefined, undefined, 0, 1);
    stop([{ ...page([]), [mark.items_field]: {} }], undefined, undefined, 0, 1);
    stop([{ ...page([]), [mark.has_more_field]: 'no' }], undefined, undefined, 0, 1);
    stop([[]], undefined, undefined, 0, 1);
    stop([more], undefined, 'next', 0, 1);
    stop([more, more], undefined, undefined, 1, 2);
    stop([more], { max_pages: 1 }, undefined, 1, 1);
    stop([more], { max_items: 1 }, undefined, 0, 1);
    stop([more], { max_items: 2 }, undefined, 1, 1);
  }
  return { version: 1, descriptionSha256: table.descriptionSha256, bodies, calls, pages };
}

/** The file text: one case on each line, so a change to the table shows as changed lines. */
export function casesText({ calls, pages, ...head }) {
  const lines = list => list.map(item => JSON.stringify(item)).join(',\n');
  return `${JSON.stringify(head).slice(0, -1)},\n"calls":[\n${lines(calls)}\n],\n"pages":[\n${lines(pages)}\n]}\n`;
}

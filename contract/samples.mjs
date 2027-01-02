// Request bodies and answers that hold every described field, for clients that declare their types.
// Such a client must send each body and return each answer without losing or changing a field.
import { isNull, resolve, variants } from './types.mjs';
import { operations as described } from './refresh.mjs';

const text = 'Text <&> "é😀"';

/** A value of the schema. `choice` picks one of several alternatives; `full` fills every optional field. */
function sample(document, schema, choice, full) {
  const found = resolve(document, schema);
  if (found.allOf) return Object.assign({}, ...found.allOf.map(part => sample(document, part, choice, full)));
  const options = variants(found);
  if (options) {
    const parts = options.filter(part => !isNull(part));
    return !full && parts.length < options.length ? null : sample(document, parts[choice % parts.length], choice, full);
  }
  const types = [found.type].flat();
  if (!full && types.includes('null') || isNull(found)) return null;
  if (found.enum) return found.enum[choice % found.enum.length];
  switch (types.find(type => type !== 'null')) {
    case 'string': return found.pattern?.includes('[0-9]') && found.maxLength === 20 ? '9223372036854775807' : found.pattern === '^-?[0-9]\\.[0-9]{3}$' ? '0.900' : text;
    case 'integer': return Number.MAX_SAFE_INTEGER;
    case 'number': return 0.1;
    case 'boolean': return choice % 2 === 0;
    case 'array': return full ? [sample(document, found.items ?? {}, choice, full)] : [];
    case 'object': {
      if (found.properties) {
        return Object.fromEntries(Object.entries(found.properties).filter(([name]) => full || found.required?.includes(name))
          .map(([name, part]) => [name, sample(document, part, choice, full)]));
      }
      return full ? { 'synthetic key': sample(document, found.additionalProperties === true ? {} : found.additionalProperties ?? {}, choice, full) } : {};
    }
    default: return { synthetic: [text, 1.5, null, true] };
  }
}

/** Every alternative is used once: the largest number of alternatives decides how many samples there are. */
function samples(document, schema) {
  let most = 1;
  const seen = new Set();
  (function walk(part) {
    if (part === null || typeof part !== 'object' || seen.has(part)) return;
    seen.add(part);
    if (part.$ref) return walk(resolve(document, part));
    most = Math.max(most, (variants(part) ?? []).filter(option => !isNull(option)).length);
    for (const child of Object.values(part)) walk(child);
  })(schema);
  const list = [...Array.from({ length: most }, (_, choice) => sample(document, schema, choice, true)), sample(document, schema, 0, false)];
  return [...new Map(list.map(value => [JSON.stringify(value), value])).values()];
}

export function planSamples(document, table) {
  const source = new Map([...described(document)].map(entry => [entry.operation.operationId, entry.operation]));
  return { version: 1, descriptionSha256: table.descriptionSha256, operations: table.supported.map(entry => {
    const operation = source.get(entry.operationId);
    return {
      operationId: entry.operationId,
      bodies: entry.body === 'none' ? [] : samples(document, operation.requestBody.content['application/json'].schema),
      answers: Object.keys(entry.success).flatMap(status => entry.success[status] === 'empty' ? [{ status: Number(status) }]
        : samples(document, operation.responses[status].content['application/json'].schema).map(body => ({ status: Number(status), body }))),
    };
  }) };
}

/** The file text: one operation on each line. */
export function samplesText({ operations, ...head }) {
  return `${JSON.stringify(head).slice(0, -1)},\n"operations":[\n${operations.map(item => JSON.stringify(item)).join(',\n')}\n]}\n`;
}

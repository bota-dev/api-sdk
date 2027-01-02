import assert from 'node:assert/strict';
import { operations as described } from './refresh.mjs';

// The data types and methods of the pinned description in a small language-neutral form, for clients
// in languages that declare their types: each such generator only writes them down.

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const words = name => name.split(/[^A-Za-z0-9]+|(?<=[a-z0-9])(?=[A-Z])/).filter(Boolean);
export const pascal = name => words(name).map(word => word[0].toUpperCase() + word.slice(1)).join('');
export const camel = name => pascal(name).replace(/^./, letter => letter.toLowerCase());
/** The name in Go, which writes an initialism in capitals. */
export const goName = text => pascal(text).replace(/(Id|Url|Api|Uuid|Json|Ota)(?=[A-Z0-9]|s?$|s[A-Z])/g, part => part.toUpperCase());
const reservedInJava = new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum extends '
  + 'final finally float for goto if implements import instanceof int interface long native new package private protected public return short '
  + 'static strictfp super switch synchronized this throw throws transient try void volatile while true false null '
  // Methods that every object or every type of the client already has.
  + 'json getClass hashCode equals toString notify notifyAll wait clone finalize').split(' '));
/** The name in Java, with a line after a word that Java keeps for itself. */
export const javaName = text => {
  const plain = camel(text);
  assert.match(plain, /^[a-z][A-Za-z0-9]*$/);
  return reservedInJava.has(plain) ? `${plain}_` : plain;
};
export const resolve = (document, schema) => {
  if (!schema.$ref) return schema;
  const target = document.components.schemas[schema.$ref.slice('#/components/schemas/'.length)];
  assert.ok(target, `types_reference:${schema.$ref}`);
  return resolve(document, target);
};
export const isNull = schema => schema.type === 'null';
export const variants = schema => schema.oneOf ?? schema.anyOf;
/** An integer that is described as a number, such as a version that can only be 1. */
const whole = schema => schema.type === 'integer' || schema.type === 'number' && schema.enum?.every(Number.isInteger) === true;

/** One object that has every property of the parts. `every`: a value has all parts at once, otherwise one of them. */
export function combine(document, parts, every) {
  const objects = parts.map(part => objectOf(document, part));
  if (objects.some(object => !object)) return undefined;
  const properties = {};
  for (const object of objects) {
    for (const [name, schema] of Object.entries(object.properties)) (properties[name] ??= []).push(schema);
  }
  const lists = objects.map(object => object.required);
  return {
    type: 'object',
    properties: Object.fromEntries(Object.entries(properties).map(([name, schemas]) => {
      const distinct = [...new Map(schemas.map(schema => [JSON.stringify(schema), schema])).values()];
      // A part of a whole may narrow a property; the last description counts. Alternatives stay alternatives.
      return [name, distinct.length === 1 || every ? distinct.at(-1) : { anyOf: distinct.flatMap(schema => variants(schema) ?? [schema]) }];
    })),
    required: every ? [...new Set(lists.flat())] : lists[0].filter(name => lists.every(list => list.includes(name))),
  };
}

/** The properties of a schema that describes an object with named properties, or undefined. */
export function objectOf(document, schema) {
  const found = resolve(document, schema);
  if (found.allOf) return combine(document, found.allOf, true);
  if (variants(found)) return combine(document, variants(found).filter(part => !isNull(part)), false);
  return found.type === 'object' && found.properties ? { type: 'object', properties: found.properties, required: found.required ?? [] } : undefined;
}

export function planTypes(document, table) {
  const models = new Map();
  const values = new Map();
  const sources = new Map();
  const once = (name, schema) => {
    const text = JSON.stringify(schema);
    assert.ok(!sources.has(name) || sources.get(name) === text, `types_name_conflict:${name}`);
    const known = sources.has(name);
    sources.set(name, text);
    return known;
  };
  const scalar = (kind, nullable = false) => ({ type: { kind }, nullable });

  const componentNames = new Set(Object.keys(document.components.schemas).map(pascal));
  function model(hint, object, named = false) {
    // A type without a name of its own must not take the name of a described type.
    const name = !named && componentNames.has(hint) ? `${hint}Object` : hint;
    if (!once(name, object)) {
      const fields = [];
      models.set(name, { name, fields, sent: false, received: false });
      for (const [property, schema] of Object.entries(object.properties)) {
        fields.push({ name: property, ...type(schema, name + pascal(property)), required: object.required.includes(property),
          ...(typeof schema.description === 'string' ? { description: schema.description } : {}) });
      }
    }
    return { type: { kind: 'model', name }, nullable: false };
  }

  /** `hint` names a type that the description leaves without a name. */
  function type(schema, hint) {
    assert.ok(record(schema), `types_schema:${hint}`);
    if (schema.$ref) {
      const name = pascal(schema.$ref.split('/').at(-1));
      const object = objectOf(document, schema);
      return object ? model(name, object, true) : type(resolve(document, schema), name);
    }
    const choice = variants(schema);
    if (choice) {
      const parts = choice.filter(part => !isNull(part));
      const nullable = parts.length < choice.length || parts.some(part => [part.type].flat().includes('null'));
      if (parts.length === 1) return { ...type(parts[0], hint), nullable: true };
      const object = combine(document, parts, false);
      if (object) return { ...model(hint, object), nullable };
      if (parts.every(whole)) return scalar('integer', nullable);
      if (parts.every(part => part.type === 'string')) {
        const allowed = parts.flatMap(part => part.enum ?? []);
        if (parts.every(part => part.enum)) valueList(hint, allowed);
        return scalar('string', nullable);
      }
      if (parts.every(part => part.type === 'boolean')) return scalar('boolean', nullable);
      // A count or decimal that the API can send as a number or, to keep it exact, as text.
      if (parts.every(part => ['integer', 'number', 'string'].includes(part.type))) return scalar('exact', nullable);
      return scalar('json', nullable);
    }
    if (schema.allOf) {
      const object = objectOf(document, schema);
      assert.ok(object, `types_all_of:${hint}`);
      return model(hint, object);
    }
    const kinds = [schema.type].flat().filter(kind => kind !== undefined && kind !== 'null');
    const nullable = [schema.type].flat().includes('null');
    if (kinds.length !== 1) return scalar('json', nullable);
    const [kind] = kinds;
    if (kind === 'string') {
      if (schema.enum) valueList(hint, schema.enum);
      return scalar('string', nullable);
    }
    if (kind === 'integer' || kind === 'number') return scalar(whole({ ...schema, type: kind }) ? 'integer' : 'number', nullable);
    if (kind === 'boolean') return scalar('boolean', nullable);
    if (kind === 'array') return { type: { kind: 'list', of: type(schema.items ?? {}, `${hint}Item`).type }, nullable };
    assert.equal(kind, 'object', `types_kind:${hint}`);
    if (schema.properties) return { ...model(hint, objectOf(document, { ...schema, type: 'object' })), nullable };
    const extra = schema.additionalProperties;
    return { type: { kind: 'map', of: record(extra) && Object.keys(extra).length ? type(extra, `${hint}Value`).type : { kind: 'json' } }, nullable };
  }
  function valueList(name, list) {
    const named = [...new Set(list)].filter(value => value !== '' && value !== null);
    if (!once(`values:${name}`, named)) values.set(name, named);
  }

  const source = new Map([...described(document)].map(entry => [entry.operation.operationId, entry.operation]));
  const operations = table.supported.map(entry => {
    const operation = source.get(entry.operationId);
    const base = pascal(entry.group) + pascal(entry.name);
    const body = operation.requestBody?.content['application/json'].schema;
    const answers = Object.keys(entry.success).filter(status => entry.success[status] === 'json')
      .map(status => operation.responses[status].content['application/json'].schema);
    const distinct = [...new Map(answers.map(schema => [JSON.stringify(schema), schema])).values()];
    const result = {
      ...entry, base,
      summary: operation.summary, ...(operation.description ? { description: operation.description } : {}),
      arguments: entry.parameters.filter(parameter => parameter.in === 'path').map(parameter => ({ name: parameter.name, ...parameterType(parameter) })),
      query: entry.parameters.filter(parameter => parameter.in === 'query').map(parameter => ({ name: parameter.name, required: parameter.required, ...parameterType(parameter) })),
      bodyType: body && type(body, `${base}Request`).type,
      resultType: distinct.length ? type(distinct.length === 1 ? distinct[0] : { anyOf: distinct }, `${base}Response`).type : undefined,
    };
    mark(result.bodyType, 'sent');
    mark(result.resultType, 'received');
    return result;
  });
  function parameterType({ schema }) {
    // A composed parameter has the one type that its parts share; the request check reads the parts.
    const kinds = new Set();
    (function walk(part) {
      for (const kind of [part.type].flat()) if (kind && kind !== 'null') kinds.add(kind);
      for (const child of [...(part.allOf ?? []), ...(part.anyOf ?? [])]) walk(child);
    })(schema);
    assert.equal(kinds.size, 1, 'types_parameter');
    return scalar([...kinds][0]);
  }
  function mark(found, use) {
    if (!found) return;
    if (found.of) mark(found.of, use);
    const target = found.kind === 'model' ? models.get(found.name) : undefined;
    if (!target || target[use]) return;
    target[use] = true;
    for (const field of target.fields) mark(field.type, use);
  }

  // Groups in the order of the table, each with the groups inside it.
  const groups = new Map();
  for (const { group } of operations) {
    const parts = group.split('.');
    for (let size = 1; size <= parts.length; size++) {
      const name = parts.slice(0, size).join('.');
      if (!groups.has(name)) groups.set(name, { name, children: [], operations: [] });
      const parent = groups.get(parts.slice(0, size - 1).join('.'));
      if (size > 1 && !parent.children.includes(name)) parent.children.push(name);
    }
    groups.get(group).operations.push(operations.find(entry => entry.group === group && !groups.get(group).operations.includes(entry)));
  }
  return { models: [...models.values()], values: [...values].map(([name, list]) => ({ name, values: list })), operations, groups: [...groups.values()] };
}

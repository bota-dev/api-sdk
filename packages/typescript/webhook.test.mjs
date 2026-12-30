import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { verifyWebhookSignature } from './webhook.ts';

// The shared cases: the same file is run by every client.
const { now, cases } = JSON.parse(await readFile(new URL('../../contract/webhook-cases.json', import.meta.url)));
const first = cases[0];
const atCaseTime = context => context.mock.timers.enable({ apis: ['Date'], now: now * 1000 + 999 });

for (const { name, valid, body, headers, secret } of cases) test(`shared webhook case: ${name}`, context => {
  atCaseTime(context);
  assert.equal(verifyWebhookSignature({ body, headers, secret }), valid);
  assert.equal(verifyWebhookSignature({ body: Buffer.from(body), headers, secret }), valid);
});

test('a Fetch Headers object, and a repeated Node.js header', context => {
  atCaseTime(context);
  assert.equal(verifyWebhookSignature({ ...first, headers: new Headers(first.headers) }), true);
  const repeated = new Headers(first.headers); repeated.append('x-bota-signature', first.headers['X-Bota-Signature']);
  assert.equal(verifyWebhookSignature({ ...first, headers: repeated }), false);
  assert.equal(verifyWebhookSignature({ ...first, headers: { ...first.headers, 'X-Bota-Signature': [first.headers['X-Bota-Signature']] } }), false);
});

test('a parsed body and a missing secret are mistakes in the receiver', context => {
  atCaseTime(context);
  for (const body of [JSON.parse(first.body), undefined, null]) assert.throws(() => verifyWebhookSignature({ ...first, body }), TypeError);
  for (const secret of ['', undefined, null]) assert.throws(() => verifyWebhookSignature({ ...first, secret }), TypeError);
});

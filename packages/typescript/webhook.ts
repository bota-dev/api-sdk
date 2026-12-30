import { createHmac, timingSafeEqual } from 'node:crypto';

/** Headers of a webhook request: `req.headers` in Node.js, or a Fetch `Headers` object. */
export type WebhookHeaders =
  | { get(name: string): string | null }
  | Readonly<Record<string, string | readonly string[] | undefined>>;

export interface WebhookSignatureInput {
  /** The request body exactly as received, before JSON parsing. */
  body: string | Uint8Array;
  headers: WebhookHeaders;
  /** The signing secret of the webhook endpoint, with its `whsec_` prefix. */
  secret: string;
}

const toleranceSeconds = 300;
// The second header is present for the 24 hours in which the secret is being changed.
const signatureHeaders = ['x-bota-signature', 'x-bota-signature-next'];

function headerValue(headers: WebhookHeaders, name: string): string | undefined {
  if (typeof headers.get === 'function') return headers.get(name) ?? undefined;
  const values = Object.entries(headers).filter(([key]) => key.toLowerCase() === name).map(([, value]) => value);
  return values.length === 1 && typeof values[0] === 'string' ? values[0] : undefined;
}

/**
 * Tells whether a webhook request was signed by Bota with this secret in the last five minutes.
 * Call it before parsing the body, and answer 401 when it returns false.
 * Throws a TypeError when the body is already parsed or the secret is missing.
 */
export function verifyWebhookSignature({ body, headers, secret }: WebhookSignatureInput): boolean {
  if (typeof body !== 'string' && !ArrayBuffer.isView(body)) throw new TypeError('body must be the raw request body, not parsed JSON.');
  if (typeof secret !== 'string' || !secret) throw new TypeError('secret must be the signing secret of the webhook endpoint.');
  const timestamp = headerValue(headers, 'x-bota-timestamp');
  if (timestamp === undefined || !/^[0-9]{1,12}$/.test(timestamp)) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) > toleranceSeconds) return false;
  const expected = createHmac('sha256', secret).update(`${timestamp}.`).update(body).digest('hex');
  return signatureHeaders.some(name => {
    const signature = /^v1=([0-9a-f]{64})$/i.exec(headerValue(headers, name) ?? '')?.[1];
    return signature !== undefined && timingSafeEqual(new TextEncoder().encode(signature.toLowerCase()), new TextEncoder().encode(expected));
  });
}

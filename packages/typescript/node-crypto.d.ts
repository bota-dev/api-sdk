// Only the Node builtins used internally; this is not a general Node type shim.
declare module 'node:crypto' {
  interface Hmac {
    update(data: string | Uint8Array): Hmac;
    digest(encoding: 'hex'): string;
  }
  export function createHmac(algorithm: 'sha256', key: string): Hmac;
  export function timingSafeEqual(left: Uint8Array, right: Uint8Array): boolean;
}

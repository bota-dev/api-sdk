import type { operations } from './generated/api-schema.d.ts';
import type { ApiOperation } from './generated/api-client.ts';
import type { ReadOperation, RequestOptions } from './runtime.ts';
import type { MutationRequestOptions } from './mutation-contract.ts';

// Generated types are assertions about the pinned description, not response validation.
type JsonContent<T> = T extends { content: { 'application/json': infer Body } } ? Body : undefined;
type RequestBody<O extends ApiOperation> = NonNullable<operations[O]['requestBody']>;
type SuccessStatus<O extends ApiOperation> = keyof operations[O]['responses'] & (200 | 201 | 202 | 204);

/** Path and query values plus, where the operation takes one, a JSON object body. */
export type ApiInput<O extends ApiOperation> = Pick<operations[O]['parameters'], 'path' | 'query'> &
  ([RequestBody<O>] extends [never] ? { body?: never }
    : undefined extends operations[O]['requestBody'] ? { body?: JsonContent<RequestBody<O>> }
      : { body: JsonContent<RequestBody<O>> });
/** One member for each success status the operation declares. An empty answer has `data: undefined`. */
export type ApiResult<O extends ApiOperation> = { [S in SuccessStatus<O>]: {
  status: S; data: JsonContent<operations[O]['responses'][S]>; headers: Readonly<Record<string, string>>;
} }[SuccessStatus<O>];
/** Only the eleven certified reads may be retried. Every other operation gets one attempt. */
export type ApiOptions<O extends ApiOperation> = O extends ReadOperation ? RequestOptions : MutationRequestOptions;
export type ApiCall = <O extends ApiOperation>(operation: O, input?: ApiInput<O>, options?: ApiOptions<O>) => Promise<ApiResult<O>>;

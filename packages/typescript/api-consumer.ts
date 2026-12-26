import { BotaApiClient, BotaMutationError } from './index.ts';
import type { ApiInput, ApiResult, ApiOperation, apiComponents, EndUsersApi } from './index.ts';

const client = new BotaApiClient({ credentials: 'synthetic_type_only' });
async function consumer() {
  const users: EndUsersApi = client.endUsers;
  const list = await users.list({ query: { limit: 20 } }, { maxRetries: 2 });
  const rows: apiComponents['schemas']['EndUser'][] = list.data.data; void rows;
  const created = await client.endUsers.create({ body: { external_id: 'customer-id' } }, { maxRetries: 0 });
  const createdStatus: 201 = created.status; void createdStatus;
  const removed = await client.endUsers.delete({ path: { id: 'eu_opaque' } });
  const nothing: undefined = removed.data; void nothing;
  const chunk: ApiInput<'postRecordingsByIdChunksByChunkNumberUploadUrl'> = { path: { id: 'rec_opaque', chunk_number: 1 } };
  await client.recordings.getChunkUploadUrl(chunk);
  const finalInput: ApiInput<'postRecordingsByIdFinalize'> = { path: { id: 'rec_opaque' } };
  const finalized: ApiResult<'postRecordingsByIdFinalize'> = await client.recordings.finalize(finalInput);
  if (finalized.status === 202) { const accepted: apiComponents['schemas']['RecordingFinalizeAcceptedResponse'] = finalized.data; void accepted; }
  await client.recordings.highlights.list({ path: { id: 'rec_opaque' } });
  await client.ask.sessions.list();
  await client.devices.bind({ path: { id: 'dev_opaque' } });
  // The README example.
  const exampleUsers = await client.endUsers.list({ query: { limit: 20 } });
  const exampleCreated = await client.endUsers.create({ body: { external_id: 'customer-42' } });
  await client.devices.commands.create({ path: { id: 'dev_123' }, body: { type: 'start_recording' } });
  const exampleHighlights = await client.recordings.highlights.list({ path: { id: 'rec_123' } });
  await client.endUsers.delete({ path: { id: exampleCreated.data.id } });
  void exampleUsers; void exampleHighlights;
  const supported: ApiOperation = 'getRecordingsByIdHighlights'; void supported;
  // @ts-expect-error a streamed operation has no generated method
  const streamed: ApiOperation = 'postAskSessions'; void streamed;
  // @ts-expect-error a streamed operation has no generated method
  await client.ask.sessions.create({ body: {} });
  // @ts-expect-error a required path cannot be omitted
  await client.endUsers.get();
  // @ts-expect-error a required body cannot be omitted
  await client.endUsers.update({ path: { id: 'eu_opaque' } });
  // @ts-expect-error a write cannot ask for a retry
  await client.endUsers.delete({ path: { id: 'eu_opaque' } }, { maxRetries: 1 });
  // @ts-expect-error a read outside the certified eleven cannot ask for a retry
  await client.recordings.highlights.list({ path: { id: 'rec_opaque' } }, { maxRetries: 1 });
  // @ts-expect-error an operation without a body takes none
  await client.endUsers.get({ path: { id: 'eu_opaque' }, body: {} });
  // @ts-expect-error query keeps its numeric type
  await client.devices.list({ query: { limit: '1' } });
}
void consumer; void BotaMutationError;

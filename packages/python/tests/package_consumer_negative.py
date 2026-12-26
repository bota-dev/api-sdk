"""Must fail installed typing: missing path input, wrong ID type, nullable data, a retried write, a left-out operation."""
from bota_api_sdk import BotaApiClient


async def rejected(client: BotaApiClient) -> None:
    await client.get_devices_by_id()
    await client.get_devices_by_id({"path": {"id": 7}})
    identity = await client.get_auth_identity()
    project: str = identity.data["project_id"]
    print(project)
    await client.post_end_users({})
    await client.patch_end_users_by_id({"body": {}})
    await client.post_end_users({"body": {}}, {"max_retries": 1})
    await client.patch_end_users_by_id({"path": {"id": 7}, "body": {}})
    await client.end_users.get()
    await client.end_users.get({"path": {"id": 7}})
    await client.end_users.delete({"path": {"id": "eu_fixture"}}, {"max_retries": 1})
    await client.end_users.update({"path": {"id": "eu_fixture"}})
    await client.ask.sessions.create({"body": {}})
    client.end_user_erasures.list_pages({}, {"max_retries": 1})
    client.integrations.list_pages()

"""Maintained public client; generated contracts share one HTTP policy runtime."""
from __future__ import annotations

from typing import cast

from .generated.api.client import BotaApi
from .generated.client import BotaApiClient as GeneratedReadClient
from .generated.mutations import models
from .runtime import UNSET, ClientOptions, MutationRequestOptions, ReadResult, UnsetType


class BotaApiClient(GeneratedReadClient, BotaApi):
    """Grouped methods for the supported customer operations, such as ``client.end_users.list()``.

    The thirteen first-beta names (``get_end_users``, ``post_end_users`` and the like) still work
    and are deprecated: each has a grouped replacement that sends the same request.
    """

    def __init__(self, options: ClientOptions) -> None:
        GeneratedReadClient.__init__(self, options)
        BotaApi.__init__(self, self.call, self.call_pages)

    async def post_end_users(self, input: models.PostEndUsersInput,
                             options: MutationRequestOptions | UnsetType = UNSET) -> ReadResult[models.PostEndUsersResponse]:
        """Deprecated: use ``end_users.create``."""
        return cast("ReadResult[models.PostEndUsersResponse]", cast(object, await self.mutate("postEndUsers", input, options)))

    async def patch_end_users_by_id(self, input: models.PatchEndUsersByIdInput,
                                    options: MutationRequestOptions | UnsetType = UNSET) -> ReadResult[models.PatchEndUsersByIdResponse]:
        """Deprecated: use ``end_users.update``."""
        return cast("ReadResult[models.PatchEndUsersByIdResponse]", cast(object, await self.mutate("patchEndUsersById", input, options)))

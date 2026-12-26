export interface paths {
    "/ask/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Sessions */
        get: operations["getAskSessions"];
        put?: never;
        /**
         * Create Session
         * @description Create a session for a scope (`recording`, `library`, or `selected`). With `initial_message` the session is created and the first message answered in one call (200, returns the ask result); without it, an empty session is returned (201).
         */
        post: operations["postAskSessions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ask/sessions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Session */
        get: operations["getAskSessionsById"];
        put?: never;
        post?: never;
        /** Delete Session */
        delete: operations["deleteAskSessionsById"];
        options?: never;
        head?: never;
        /** Update Session */
        patch: operations["patchAskSessionsById"];
        trace?: never;
    };
    "/ask/sessions/{id}/active-leaf": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Select Conversation Branch */
        post: operations["postAskSessionsByIdActiveLeaf"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ask/sessions/{id}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Messages */
        get: operations["getAskSessionsByIdMessages"];
        put?: never;
        /**
         * Send Message
         * @description Append a user message and get the assistant answer. This is the ask action for multi-turn conversations; scope is taken from the session.
         */
        post: operations["postAskSessionsByIdMessages"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ask/sessions/{id}/messages/{messageId}/edit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Edit User Message
         * @description Create a sibling user message and generate a fresh answer while preserving the original branch. The selected provider routes are pinned before generation.
         */
        post: operations["postAskSessionsByIdMessagesByMessageIdEdit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ask/sessions/{id}/messages/{messageId}/regenerate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Regenerate Assistant Message
         * @description Create a sibling answer for an existing assistant message, optionally using a different provider candidate. The selected provider routes are pinned before generation.
         */
        post: operations["postAskSessionsByIdMessagesByMessageIdRegenerate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ask/sessions/{id}/stop": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Stop Generation
         * @description Request cancellation using the run_id from the SSE meta event. Idempotent 202 also applies if the run already finished; reconcile stored messages.
         */
        post: operations["postAskSessionsByIdStop"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/identity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Project Credential Identity
         * @description Read only the verified project secret/restricted key context without a business-read scope. Secret scopes are null with project_secret mode; restricted scopes are exact granted metadata, including an empty array. Other operation-specific admission still applies. The test-mode flag does not certify test/live data or billing isolation. No human identity, key material, expiry or OAuth authority is returned. Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getAuthIdentity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Resolved Project Config */
        get: operations["getConfig"];
        /** Set Project Config Sections */
        put: operations["putConfig"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/config/{section}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Resolved Project Config Section */
        get: operations["getConfigBySection"];
        /** Set Project Config Section */
        put: operations["putConfigBySection"];
        post?: never;
        /** Delete Project Config Section Override */
        delete: operations["deleteConfigBySection"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/config/processing": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Processing Configuration
         * @description Resolve project processing configuration. Automatic transcription, summary, embedding, and enhancement are all disabled by default.
         */
        get: operations["getConfigProcessing"];
        /**
         * Set Processing Configuration
         * @description Set project processing configuration. Enabling a feature does not approve any provider route; each exact route a regulated project intends to use must be separately approved.
         */
        put: operations["putConfigProcessing"];
        post?: never;
        /**
         * Delete Processing Configuration
         * @description Remove the project override and return to inherited/default processing configuration. All automatic processing features default to disabled.
         */
        delete: operations["deleteConfigProcessing"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/config/schema": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Configuration Sections */
        get: operations["getConfigSchema"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/config/schema/{section}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Configuration Section Definition */
        get: operations["getConfigSchemaBySection"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Devices
         * @description Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getDevices"];
        put?: never;
        /** Register Device */
        post: operations["postDevices"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Device
         * @description Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getDevicesById"];
        put?: never;
        post?: never;
        /**
         * Delete Device
         * @description Delete the backend device resource. This does not perform a physical factory reset or prove physical recording cleanup; the serial remains lifetime-reserved.
         */
        delete: operations["deleteDevicesById"];
        options?: never;
        head?: never;
        /** Update Device */
        patch: operations["patchDevicesById"];
        trace?: never;
    };
    "/devices/{id}/bind": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Bind Device
         * @description Bind immediately or prepare an encrypted provisional token. Projects enrolled in factory verification require factory_proof for both modes. Sign the single-use binding challenge with P-256 SHA-256 and send a low-S raw r||s signature in lowercase hex. Other projects retain first authorized PK_D pinning. New issuance requires hpke_v1. country_protocol_version=1 opts into signed Project-country configuration. Existing Projects without a country resolve to US. New Projects require an explicit country. Country metadata is signed after successful confirmation.
         */
        post: operations["postDevicesByIdBind"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/bind/{bindingAttemptId}/abort": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Abort Device Binding
         * @description Revoke a provisional device token without deleting the registered device row. A confirmed binding is never undone.
         */
        post: operations["postDevicesByIdBindByBindingAttemptIdAbort"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/bind/{bindingAttemptId}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirm Device Binding
         * @description Commit a provisional binding after the physical device accepts its token. Repeating a successful confirmation is idempotent.
         */
        post: operations["postDevicesByIdBindByBindingAttemptIdConfirm"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/commands": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Commands */
        get: operations["getDevicesByIdCommands"];
        put?: never;
        /**
         * Create Command
         * @description Queue start_recording, pause_recording, resume_recording, stop_recording or trigger_upload for a bound, recently connected device enrolled in direct_commands v1. trigger_upload asks the device to process its pending local upload queue. Pause and resume require the matching active recording. Find requests LED and vibration for 1–30 seconds (default 10). A completed-file transfer allows Find and Start Recording. An active or paused recording blocks Find. stop_find_device stops the indication during either activity. Use POST /devices/{id}/reset to request a factory reset for a bound device.
         */
        post: operations["postDevicesByIdCommands"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/commands/{commandId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Device Command
         * @description Requires devices:read. Read one existing command by authenticated project and command ID. The current handler does not independently constrain lookup by the device path parameter: clients must verify returned device_id. This GET does not relay, acknowledge, cancel or create a command. Lifecycle fields are backend reports, not independent physical execution proof. Responses may include sensitive delivery credentials and payloads; do not log the whole object.
         */
        get: operations["getDevicesByIdCommandsByCommandId"];
        put?: never;
        post?: never;
        /** Cancel Command */
        delete: operations["deleteDevicesByIdCommandsByCommandId"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/commands/{commandId}/ack": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Acknowledge Command
         * @description The target device acknowledges signed recording, upload and queued Find with its current credential. Find start requires led_activated=true and vibration_activated=true after the bounded indication. Find stop requires finding_stopped=true. A signed factory reset completes through the target device or its scoped wipe-completion credential. Successful reset completion unbinds the device, revokes its device token and clears device-level configuration.
         */
        post: operations["postDevicesByIdCommandsByCommandIdAck"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/commands/pending": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Pending Commands
         * @description Acquire eligible legacy relay commands. Signed command discovery uses POST on this resource. Queued Find uses /find-grant. Devices enrolled in signed lifecycle actions receive reset on their own heartbeat.
         */
        get: operations["getDevicesByIdCommandsPending"];
        put?: never;
        /**
         * Discover Signed BLE Command Offers
         * @description Read eligible command IDs for the specified current device binding with devices:read. Discovery is read-only. The returned metadata contains no command token or executable grant. An empty list means there is no eligible relay offer.
         */
        post: operations["postDevicesByIdCommandsPending"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Resolved Device Config */
        get: operations["getDevicesByIdConfig"];
        /** Set Device Config Sections */
        put: operations["putDevicesByIdConfig"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/config/{section}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Resolved Device Config Section */
        get: operations["getDevicesByIdConfigBySection"];
        /** Set Device Config Section */
        put: operations["putDevicesByIdConfigBySection"];
        post?: never;
        /** Delete Device Config Section Override */
        delete: operations["deleteDevicesByIdConfigBySection"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/deprovision-grant": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Deprovision Grant
         * @description Create a short-lived, nonce-bound BLE grant for non-destructive device deprovisioning.
         */
        post: operations["postDevicesByIdDeprovisionGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/encrypted-upload-v2/contexts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Upload Credential Context
         * @description Upload-only opaque credential exchange; pairing is unchanged. Secret keys, recordings:write restricted keys or the exact device token. The device supplies a fresh independent nonce. Same scoped nonce returns the exact original challenge; no retry extends its 60-second expiry.
         */
        post: operations["postDevicesByIdEncryptedUploadV2Contexts"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/encrypted-upload-v2/contexts/{contextId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Upload Credential Context
         * @description Poll exact immutable challenge/result bytes under current project/device/binding eligibility. Polling never renews expiry. Firmware independently enforces its original 30-second attempt deadline.
         */
        get: operations["getDevicesByIdEncryptedUploadV2ContextsByContextId"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/encrypted-upload-v2/contexts/{contextId}/proof": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit Opaque Upload Credential Proof
         * @description Relay exact device-produced HPKE bytes; never send a raw device token in the body. Identical retry repairs a lost enqueue. A different proof conflicts. The isolated worker authenticates the installed credential and current binding before persisting a signed result.
         */
        post: operations["postDevicesByIdEncryptedUploadV2ContextsByContextIdProof"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/factory-reset-grant": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Factory Reset Grant
         * @description Create a single-use, 300-second reset-only authorization for the exact device, pending/delivered factory_reset command, current binding generation and live 16-byte nonce. Requires devices:write. The 179-byte HPKE envelope cannot be substituted with a deprovision grant. Reset erases physical device data and preserves cloud recordings.
         */
        post: operations["postDevicesByIdFactoryResetGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/find-binding": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create current Find binding confirmation
         * @description Revision 2 only; requires devices:write, the current bound device and active credential. Confirmation is signed after binding commit. Device persists it and signs the ACK before revision-2 Find grants can be issued. Legacy credentials without a commitment require rebind. This handshake does not change normal bind/confirm.
         */
        post: operations["postDevicesByIdFindBinding"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/find-binding/ack": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Acknowledge durable Find binding confirmation
         * @description Revision 2 only; requires devices:write, the current bound device and active credential. Confirmation is signed after binding commit. Device persists it and signs the ACK before revision-2 Find grants can be issued. Legacy credentials without a commitment require rebind. This handshake does not change normal bind/confirm.
         */
        post: operations["postDevicesByIdFindBindingAck"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/find-grant": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create BLE Find Grant
         * @description Issue a single-use Find authorization for a bound device with devices:write. To relay an existing cloud command, submit protocol_version=2, command_id, expected_binding_generation and a fresh FIND_CHALLENGE nonce_d. The server derives the start/stop action, request ID and duration from the queued command. The target device can use the signed 16-byte request ID to acknowledge this command after BLE delivery. A competing heartbeat or BLE relay can claim it only once. The standalone form authorizes an App operation without enqueuing a cloud command. Revision 2 requires an acknowledged current binding. The App writes the 193-byte grant to FIND_GRANT (ATT MTU at least 196) before the exact control. Only the physical outcome can establish execution.
         */
        post: operations["postDevicesByIdFindGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/grant": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create BLE Recording Grant
         * @description For a qualified action and device, supply the command ID, current owner and binding generation, and fresh BLE nonce. The device-bound envelope contains the original signed command. Only the device can acknowledge execution. The independent manual recording request returns its existing 171-byte grant.
         */
        post: operations["postDevicesByIdGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/heartbeat": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Device Heartbeat
         * @description Report device status and optional diagnostics. Authenticated app relays may also include bounded client_context observations; invalid metadata does not fail a valid core heartbeat. Direct device tokens cannot renew client presence. A direct revision-2 device may offer find_authorization with its independent nonce; the response can contain one single-delivery signed Find command. Invalid or unavailable Find authorization preserves ordinary heartbeat handling. Legacy and app-relayed heartbeats do not consume Find commands.
         */
        post: operations["postDevicesByIdHeartbeat"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/ota": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Device OTA Status
         * @description The device's most recent assignment, whatever became of it — read `status` to see whether the update landed. `data` is null only if the device has never been assigned one.
         */
        get: operations["getDevicesByIdOta"];
        put?: never;
        /**
         * Assign Firmware to Device
         * @description Queue a published release for one device. The device picks it up in its next heartbeat and downloads it itself. A device holds one assignment at a time — cancel the live one before assigning another.
         */
        post: operations["postDevicesByIdOta"];
        /**
         * Cancel Device OTA Assignment
         * @description Call off the live assignment so the device can be given another one. A manifest the device already holds cannot be recalled — if the returned assignment has a `delivered_at`, it may still install.
         */
        delete: operations["deleteDevicesByIdOta"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/ota-grant": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Issue Bluetooth OTA Grant
         * @description Authorize an App SDK Bluetooth transfer of an exact published release to an enrolled device in your project. Requires a secret key or a restricted key with devices:write. The release must belong to your organization, match the device model, and include a Bluetooth image. Return this opaque grant to the app; keep the API key on your backend. Issuing a grant neither schedules a WiFi/cellular update nor confirms installation.
         */
        post: operations["postDevicesByIdOtaGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/ota/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Device OTA History
         * @description Every assignment this device has had, newest first.
         */
        get: operations["getDevicesByIdOtaHistory"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reset Device
         * @description Creates a durable factory-reset command for a bound device only when its reported firmware supports the dedicated reset grant and complete customer-artifact wipe (release 1.0.20 or newer). Unsupported or unknown firmware returns 400 with update-first guidance. Existing reset commands remain recoverable. The device remains bound until it wipes local recordings and acknowledges the exact command.
         */
        post: operations["postDevicesByIdReset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Device State
         * @description Returns reported device readings and optional self-reported BLE client observations. Client presence does not prove continuous connectivity or select command delivery.
         */
        get: operations["getDevicesByIdState"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/unbind": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Unbind Device
         * @description Cloud unbind cancels undelivered commands for the departing binding that have no execution authorization. A delivered or authorized factory reset blocks unbind until completion.
         */
        post: operations["postDevicesByIdUnbind"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/{id}/wifi-config/grant": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Grant WiFi Config
         * @description Issue a one-use 60-second signed HPKE grant and ephemeral App key. Requires devices:write on a secret or restricted partner credential, explicit current end_user_id, binding_generation and fresh BLE AUTH_NONCE. Device tokens and legacy requests are rejected. Select protocol_version from exact firmware capability (omitted means v2). V3 verifies the active credential commitment independently of token-delivery mode; v2 retains its device-side installation-envelope requirement. Use list_saved or forget only after the device advertises support. Use a fresh grant per operation. Never send SSID, password or profile identifiers to this API. Responses are no-store and excluded from idempotency caching; never persist or log the key.
         */
        post: operations["postDevicesByIdWifiConfigGrant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/claim": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Retired Device Claim
         * @description Use encrypted device binding. This route no longer issues credentials or changes device state.
         */
        post: operations["postDevicesClaim"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/devices/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Fleet Status */
        get: operations["getDevicesStats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-user-erasures": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List end user erasures
         * @description Use a project secret key or a restricted key with end_users:read. Newest first.
         */
        get: operations["getEndUserErasures"];
        put?: never;
        /**
         * Erase an end user
         * @description Use a project secret key or a restricted key with end_users:erase; end_users:write is not enough. Removes the end user with their recordings, transcripts, summaries, AI chats and copies held by AI vendors, within 30 days. Their credentials are revoked, their devices are released and their content is locked at once. Asking again for the same end user returns the erasure already under way. Also accepts an end user who was deactivated earlier. Each status change is sent as the end_user.erasure_updated webhook event, which carries the erasure id but not the end user id.
         */
        post: operations["postEndUserErasures"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-user-erasures/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an end user erasure
         * @description Use a project secret key or a restricted key with end_users:read. Works after the end user is gone.
         */
        get: operations["getEndUserErasuresById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-user-erasures/{id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cancel an end user erasure
         * @description Use a project secret key or a restricted key with end_users:erase; end_users:write is not enough. Possible until grace_expires_at. The content becomes readable again. Revoked credentials and released devices stay as they are, and a device that already erased itself does not get its recordings back.
         */
        post: operations["postEndUserErasuresByIdCancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-user-erasures/{id}/receipt": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the receipt of an end user erasure
         * @description Use a project secret key or a restricted key with end_users:read. Lists what was removed, what is kept and why, which vendors were told and their answers. It holds identifiers, times and digests, never content.
         */
        get: operations["getEndUserErasuresByIdReceipt"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List End Users
         * @description Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getEndUsers"];
        put?: never;
        /**
         * Create End User
         * @description Create a project-scoped end user. A JSON object is required; {} is allowed. Unknown request properties are stripped. Omitted optional values use stored defaults. A non-null external_id is project-unique for active end users; duplicate creation returns 409, not a recovered success. The response preserves the existing repository row and may include additional properties. The SDK does not automatically retry, supply an Idempotency-Key, or reconcile an uncertain outcome. Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        post: operations["postEndUsers"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-users/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get End User
         * @description Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getEndUsersById"];
        put?: never;
        post?: never;
        /**
         * Deactivate End User
         * @description Deactivate the end user, revoke credentials, and unbind devices; existing recordings and derived data are retained. This is not an erasure: use POST /end-user-erasures to remove the content.
         */
        delete: operations["deleteEndUsersById"];
        options?: never;
        head?: never;
        /**
         * Update End User
         * @description Update name, email or metadata in the authenticated project. A JSON object is required; {} is allowed and returns the current active row without an update. Omitted fields stay unchanged. Supplied metadata replaces the whole metadata object, without a merge. external_id is immutable through this operation; it and other unknown properties are stripped. Null is not accepted for the declared request fields. The response preserves the existing repository row and may include additional properties. The SDK does not automatically retry, supply an Idempotency-Key, or reconcile an uncertain outcome. Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        patch: operations["patchEndUsersById"];
        trace?: never;
    };
    "/end-users/{id}/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Resolved End User Config */
        get: operations["getEndUsersByIdConfig"];
        /** Set End User Config Sections */
        put: operations["putEndUsersByIdConfig"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-users/{id}/config/{section}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Resolved End User Config Section */
        get: operations["getEndUsersByIdConfigBySection"];
        /** Set End User Config Section */
        put: operations["putEndUsersByIdConfigBySection"];
        post?: never;
        /** Delete End User Config Section Override */
        delete: operations["deleteEndUsersByIdConfigBySection"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-users/{id}/terms": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Current Terms and Own Acceptance
         * @description Project-scoped active EndUser only. End-user tokens can access only themselves. GET records no acceptance or notice. A missing receipt is not consent to new processing.
         */
        get: operations["getEndUsersByIdTerms"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-users/{id}/terms/acceptances": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Record Affirmative Terms Acceptance
         * @description Submit only after the EndUser explicitly accepts the displayed exact version. Requires end_users:write or the same EndUser token. A trusted API client mediates this assertion; it is not recording consent or authority to bind an organization. Retries return the original server receipt.
         */
        post: operations["postEndUsersByIdTermsAcceptances"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-users/{id}/terms/documents/{version}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Immutable Terms Snapshot */
        get: operations["getEndUsersByIdTermsDocumentsByVersion"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-users/{id}/terms/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export Own Terms Events
         * @description Ascending, subject-scoped keyset pagination. No access to another project or EndUser. Receipts contain no email, IP address, user agent or session token.
         */
        get: operations["getEndUsersByIdTermsEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-users/{id}/terms/notices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Record In-App Terms Presentation
         * @description Call only after actual in-app presentation. This is a mediated client assertion, not email delivery or proof of reading. Requires end_users:write or the same EndUser token; immutable, server-timestamped and retry-safe. No subject or time may be supplied.
         */
        post: operations["postEndUsersByIdTermsNotices"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/end-users/{id}/user-token": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create End User Token
         * @description Requires a secret project key. Issue an end-user-scoped credential, separate from Platform developer login. Treat the returned token and connection command as secrets; this is credential issuance, not a read.
         */
        post: operations["postEndUsersByIdUserToken"];
        /** Revoke End User Token */
        delete: operations["deleteEndUsersByIdUserToken"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/firmware-releases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Firmware Releases
         * @description Published releases for your organization, newest first. Pass `device_id` to narrow it to what that device can install; without it you get everything published. Drafts are never returned — an unpublished release has a placeholder checksum and no uploaded image.
         */
        get: operations["getFirmwareReleases"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/firmware-releases/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Firmware Release */
        get: operations["getFirmwareReleasesById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/firmware-releases/{id}/download-url": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Firmware Download URL
         * @description A presigned URL for one of the release images. Verify what you download against the matching `sha256` before installing it.
         */
        get: operations["getFirmwareReleasesByIdDownloadUrl"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/integrations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Provider Integrations */
        get: operations["getIntegrations"];
        put?: never;
        /** Create or Replace Provider Integration */
        post: operations["postIntegrations"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/integrations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete Provider Integration */
        delete: operations["deleteIntegrationsById"];
        options?: never;
        head?: never;
        /** Update Provider Integration */
        patch: operations["patchIntegrationsById"];
        trace?: never;
    };
    "/integrations/{providerType}/{providerName}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Provider Integration */
        get: operations["getIntegrationsByProviderTypeByProviderName"];
        put?: never;
        post?: never;
        /** Delete Provider Integration */
        delete: operations["deleteIntegrationsByProviderTypeByProviderName"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/integrations/{providerType}/{providerName}/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Test Provider Credential
         * @description Performs one external provider request with redirects refused and a 10-second request deadline. Treat as an explicit effect, not a metadata read or processing-route approval. Uses the stored key when api_key is omitted. HIPAA/GDPR projects fail closed with 409 because credential-test egress has no approved regulated route.
         */
        post: operations["postIntegrationsByProviderTypeByProviderNameTest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Recordings
         * @description Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getRecordings"];
        put?: never;
        /**
         * Create Recording
         * @description When recording_uuid and recording_generation are supplied with a device_id, an exact identity replay returns the original recording and does not emit a duplicate recording.created event. Explicit recover_streaming with streaming=false, source=device and the original recorded_at converts an interrupted legacy stream to same-row whole-file recovery. An uploaded row is returned unchanged for completion reconciliation; 425 upload_recovery_pending requires retrying the same identity after prior object cleanup.
         */
        post: operations["postRecordings"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Recording
         * @description Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getRecordingsById"];
        put?: never;
        post?: never;
        /**
         * Delete Recording
         * @description Remove the recording and related database rows, and commit asynchronous cleanup intent for known Bota-owned storage objects. A 204 response does not mean storage cleanup has already finished.
         */
        delete: operations["deleteRecordingsById"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/chunks/{chunk_number}/upload-url": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Get Streaming Chunk Upload URL
         * @description Legacy numbered chunk upload is unchanged. Optional upload_context opts into task-local immutable chunk objects; coordinated requests also require file_size_bytes (1..8388608). Follow required_headers. This is HTTP chunk upload, with no WS descriptor or confirm call.
         */
        post: operations["postRecordingsByIdChunksByChunkNumberUploadUrl"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/download-url": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Download URL
         * @description Generate a pre-signed S3 URL. For the plain raw path, URL issuance does not check object existence; fetch the returned URL to confirm publication.
         */
        get: operations["getRecordingsByIdDownloadUrl"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/encrypted-upload-v2/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Encrypted Upload v2 Session
         * @description Create an encrypted batch session for the original bota_enc_v2 ciphertext. For a marked local_wifi capture, a project App relay must set markers_required to true. Requires rollout approval, a Bota-managed whole-file target and an 864-byte signed bundle capacity. Omit the field for all other sessions. Omit transfer_mode or select whole_file to receive the whole-file staging target. Use its method and headers for the transfer. Select resumable for a ciphertext of at most 512 MiB to receive an authenticated chunk upload path. Optional resume_channels is valid only with resumable and must list distinct channels including the origin. Omit it to request only the origin. Apps relay ciphertext, signed authorization, manifest and receipt as opaque bytes. Each operation remains subject to current actor, recording and signed channel authority.
         */
        post: operations["postRecordingsByIdEncryptedUploadV2Sessions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/encrypted-upload-v2/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Encrypted Upload v2 Session
         * @description Read durable batch status with Cache-Control: no-store. An active resumable session additionally returns the staged offset, writer epoch, caller writer ID and staging-complete flag. A client can normally use the chunk POST acknowledgement directly. Deletion requires the exact verified audio receipt and durable local terminal state. Marker-required captures additionally require the exact marker_completion_receipt_base64 binding the audio receipt and final sealed metadata; transfer, manifest acceptance or audio-only success never authorizes their deletion.
         */
        get: operations["getRecordingsByIdEncryptedUploadV2SessionsBySessionId"];
        put?: never;
        post?: never;
        /**
         * Cancel Encrypted Upload v2 Session
         * @description Cancel a pre-processing batch session using its exact owner revision. A resumable session can be cancelled by its current writer and epoch before manifest acceptance. Cleanup of staged ciphertext and one-time recipient material is idempotent.
         */
        delete: operations["deleteRecordingsByIdEncryptedUploadV2SessionsBySessionId"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/encrypted-upload-v2/sessions/{session_id}/manifest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit Encrypted Upload v2 Manifest
         * @description HEAD-verifies the staged ciphertext, authenticates the exact 580-byte batch manifest, and schedules verification/decryption/publication. The first manifest on a resumable session requires a sealed ciphertext and the current writer and epoch. HTTP success confirms manifest acceptance only; it never authorizes deletion from the device.
         */
        post: operations["postRecordingsByIdEncryptedUploadV2SessionsBySessionIdManifest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/encrypted-upload-v2/sessions/{session_id}/markers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Recording Markers
         * @description Read one immutable revision under current upload-owner authorization. Secret keys, restricted keys with recordings:write, or the current activated device token are accepted. All millisecond u64 values are decimal strings. Media remains pending until atomic logical completion.
         */
        get: operations["getRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/encrypted-upload-v2/sessions/{session_id}/markers/authorization": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Recover Recording Marker Authorization
         * @description Return the exact durable authorization and 176-byte capture context after current actor and binding checks, including after admission policy is disabled. Does not grant device acceptance or deletion.
         */
        get: operations["getRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkersAuthorization"];
        put?: never;
        /**
         * Authorize Recording Marker Batch
         * @description Explicit qualified-device policy required. Call before accepting the audio manifest. Persists the marker-required profile before returning a signed 280-byte authorization. An exact retry reuses original bytes; owner transfer is not supported.
         */
        post: operations["postRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkersAuthorization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/encrypted-upload-v2/sessions/{session_id}/markers/batch": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit Encrypted Recording Marker Batch
         * @description Relay the exact 200-byte seal and complete bounded HPKE snapshot pages after audio manifest acceptance. A sealed empty set is required for zero markers. Verified metadata is not deletion proof. Exact encrypted retries recover immutable logical completion even after temporary keys are destroyed.
         */
        post: operations["postRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkersBatch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/encrypted-upload-v2/sessions/{session_id}/recover": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Recover Expired Encrypted Upload v2 Session
         * @description Replace the latest pre-manifest session for the same ciphertext. Set markers_required to true when renewing an admitted marked local_wifi session. The default reason expired requires elapsed expiry. Explicit reason nonce_changed permits a live BLE or direct owner when the supplied 16-byte nonce differs from its retained signed authorization. Reason channel_changed requires channel wifi or cellular, a different direct parent channel and a stopped old radio attempt; the transaction cancels the old owner and issues a successor with a higher revision. Firmware validates fresh authorization and starts ciphertext at byte zero. Requires Storage0406 batch, upload-context and recovery capabilities (mask 0x37f) and current binding/policy authority. Never replaces an ever-accepted manifest. Returns the unique persisted successor, even if that successor has expired; obtain its authorization with session status. Ordinary creation cannot bypass session history. Retries always recheck current actor authority and bypass generic Idempotency-Key response caching. Resumable sessions keep the original mode and signed channel set on replacement. On a radio switch, retry the active chunk. Replacing a live resume session for a changed nonce requires the current writer epoch.
         */
        post: operations["postRecordingsByIdEncryptedUploadV2SessionsBySessionIdRecover"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/encrypted-upload-v2/sessions/{session_id}/staging-url": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Renew Encrypted Upload v2 Staging URL
         * @description Re-sign the same checksum-bound staging object for its current owner. Requires staging state, an unexpired session, unchanged live binding/recording and policy snapshot. Does not change authorization, session expiry, recipient, owner or object identity. A resumable session returns 409 and continues through its authenticated upload path.
         */
        post: operations["postRecordingsByIdEncryptedUploadV2SessionsBySessionIdStagingUrl"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/encrypted-upload-v2/sessions/{session_id}/upload": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Upload a Resumable Ciphertext Chunk
         * @description Send 1 MiB of the original ciphertext at its zero-based byte offset, or the shorter final chunk. Keep one chunk outstanding and retry it after an uncertain result. Read each acknowledgement fresh (Cache-Control: no-store). A matching retry returns the authoritative current_offset. A gap returns 409 offset_mismatch with the current offset. Different bytes for a committed range return 409 encrypted_upload_v2_session_conflict without progress. For a writer handoff, the current writer replays a committed chunk with the target identity and a commitment to a fresh secret. The separately authenticated target replays the last committed chunk with the secret on a signed, authorized channel. A successful handoff preserves the offset and fences the old epoch. Handoffs close when sealing starts. complete indicates ciphertext staging only. Submit the existing signed manifest and verify the original signed completion receipt before deleting the recording.
         */
        post: operations["postRecordingsByIdEncryptedUploadV2SessionsBySessionIdUpload"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/finalize": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Finalize Streaming Upload
         * @description Accept streaming finalization after all declared chunks exist and queue strict ordered stitching. Returns 425 while assembly, SHA-256 verification or legacy plaintext device OGG/Opus media validation is pending; hashless device OGG/Opus is also validated. Retry the identical request until 200. Invalid content returns 409 upload_integrity_failed. Missing chunks are never skipped.
         */
        post: operations["postRecordingsByIdFinalize"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/highlights": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List recording Highlights
         * @description Use a project secret key or a restricted key with recordings:read. Returns individual points with optional notes and images, independent of device completion. Group nearby points only for display. A live offset is the last contiguous received audio position and may lag capture.
         */
        get: operations["getRecordingsByIdHighlights"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/highlights/{highlightId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Save a recording Highlight
         * @description Use a project secret key or a restricted key with recordings:read. Restricted writes also require recordings:write. Use a new lowercase UUID for a new point. Reuse the ID on retry. Send expected_revision 0 on creation or first annotation of a device point, then use the returned revision. Preserve the position of a locked point.
         */
        put: operations["putRecordingsByIdHighlightsByHighlightId"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/highlights/{highlightId}/attachments/{attachmentId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read a Highlight image
         * @description Use a project secret key or a restricted key with recordings:read. Returns image bytes by default. Use format=base64 for JSON.
         */
        get: operations["getRecordingsByIdHighlightsByHighlightIdAttachmentsByAttachmentId"];
        /**
         * Attach an image to a saved Highlight
         * @description Use a project secret key or a restricted key with recordings:read. Restricted writes also require recordings:write. Send up to 2 MiB of decoded JPEG or PNG under a fresh lowercase UUID. Retry with the same bytes and ID.
         */
        put: operations["putRecordingsByIdHighlightsByHighlightIdAttachmentsByAttachmentId"];
        post?: never;
        /**
         * Remove a Highlight image
         * @description Use a project secret key or a restricted key with recordings:read. Restricted writes also require recordings:write. Keeps the point, text and other images.
         */
        delete: operations["deleteRecordingsByIdHighlightsByHighlightIdAttachmentsByAttachmentId"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/markers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Recording Markers for Playback
         * @description Requires recordings:read. The first page may omit revision; all continuation pages must use the returned immutable revision. Unsupported, pending and a verified empty set are distinct. Millisecond values remain decimal strings. No upload-session credentials or signed documents are returned.
         */
        get: operations["getRecordingsByIdMarkers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/streaming-status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Protected Stream Marker Status
         * @description Ordinary recordings:read permission. Scalar facts only; no device token, key or signed document is exposed. Optional session_id selects an exact retained session; omission selects the latest protected session. State sealed means marker metadata is complete, not audio publication. Revision may be zero.
         */
        get: operations["getRecordingsByIdStreamingStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/upload-complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Complete Upload
         * @description Accept the upload-completion lifecycle transition. When content_sha256 is supplied or the upload is legacy plaintext device OGG/Opus, returns 425 until the server independently verifies the stored object. Device OGG/Opus requires valid media and matching declared length, including hashless requests whose digest is computed by the server; retry the identical request and treat only 200 as permission to delete the source. A mismatch enters integrity_failure and requires a fresh upload URL plus a full re-upload.
         */
        post: operations["postRecordingsByIdUploadComplete"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/upload-relay": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Upload Historical P10 Relay Ciphertext
         * @description Historical compatibility endpoint only. Applied Encrypted Upload v2 policy rejects the request before reading its binary body.
         */
        post: operations["postRecordingsByIdUploadRelay"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/{id}/upload-url": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Get Upload URL
         * @description Generate a pre-signed S3 URL. Legacy requests are unchanged. An explicit upload_context opts into isolated immutable whole-file candidates; this requires an admitted device token and a sealed source size/hash. Send every returned required_headers field on PUT. A 412 is not completion; query/complete to verify the existing candidate.
         */
        post: operations["postRecordingsByIdUploadUrl"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/recordings/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Search Recordings
         * @description Semantic (hybrid dense + keyword) search over an end user's transcript chunks. Returns the top-K most relevant chunks with timestamps for citation deep-linking.
         */
        post: operations["postRecordingsSearch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/summaries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Summaries
         * @description Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getSummaries"];
        put?: never;
        /**
         * Create Summary
         * @description Create a summary from a transcription. Provide either template_id or prompt (not both).
         */
        post: operations["postSummaries"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/summaries/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Summary
         * @description Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getSummariesById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/summary-templates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Summary Templates
         * @description Organization-scoped custom templates and accessible system templates; not cursor-paginated.
         */
        get: operations["getSummaryTemplates"];
        put?: never;
        /** Create Summary Template */
        post: operations["postSummaryTemplates"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/summary-templates/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Summary Template */
        get: operations["getSummaryTemplatesById"];
        put?: never;
        post?: never;
        /** Delete Summary Template */
        delete: operations["deleteSummaryTemplatesById"];
        options?: never;
        head?: never;
        /** Update Summary Template */
        patch: operations["patchSummaryTemplatesById"];
        trace?: never;
    };
    "/transcriptions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Transcriptions
         * @description Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getTranscriptions"];
        put?: never;
        /**
         * Create Transcription
         * @description Requires an uploaded recording. A protected processing input policy returns 409 processing_input_not_ready before queueing; no raw or enhanced fallback is allowed. New or unverified legacy plaintext device OGG/Opus in uploaded state also requires completed integrity verification before processing; historical completed reprocessing retains its existing behavior; 425 upload_verification_pending requires completion reconciliation, and 409 upload_integrity_failed requires retained-source recovery.
         */
        post: operations["postTranscriptions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/transcriptions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Transcription
         * @description Error and header metadata describes the authenticated non-playground middleware chain. Header presence is conditional and does not imply cross-origin browser access; CORS policy applies.
         */
        get: operations["getTranscriptionsById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        AskMessage: {
            /**
             * @description Present for AI assistant messages; omitted for user, system and tool messages.
             * @enum {boolean}
             */
            ai_generated?: true;
            content: string;
            /** Format: date-time */
            created_at: string;
            finish_reason: string | null;
            /** @example msg_abc123 */
            id: string;
            model: string | null;
            parent_message_id: string | null;
            parts: components["schemas"]["MessagePart"][];
            provider: string | null;
            /** @enum {string} */
            role: "user" | "assistant" | "system" | "tool";
            tokens: {
                cached: number | null;
                input: number | null;
                output: number | null;
            };
        };
        AskProviderError: {
            error: {
                /** @enum {string} */
                code: "internal_error";
                message: string;
            };
            /** @enum {boolean} */
            retryable: true;
            session_id: string;
        };
        BillingRateLimitError: {
            error: {
                /** @enum {string} */
                code: "RATE_LIMIT_EXCEEDED";
                details: {
                    current: number;
                    limit: number;
                    /** Format: date-time */
                    reset_at: string;
                    tier: string;
                };
                message: string;
                /** @enum {string} */
                type: "rate_limit_exceeded";
            };
        };
        /** @description Current binding only. Cloud reachability does not authorize commands or establish BLE connectivity. */
        CloudPresence: {
            basis: ("applied" | "legacy") | null;
            binding_generation: number;
            /** Format: date-time */
            last_heartbeat_at: string | null;
            /** Format: date-time */
            online_until: string | null;
            /** Format: date-time */
            server_time: string;
            source: ("direct" | "app_relay") | null;
            /** @enum {string} */
            state: "online" | "offline" | "never_seen" | "unknown";
        };
        Command: {
            /** Format: date-time */
            created_at: string;
            /**
             * Format: date-time
             * @description Time the backend selected the command for a delivery response.
             */
            delivered_at: string | null;
            device_id: string;
            error: {
                code: string;
                message: string;
            } | null;
            /**
             * Format: date-time
             * @description Time the backend recorded an executed or failed result.
             */
            executed_at: string | null;
            /** Format: date-time */
            expires_at: string | null;
            /** @description Project command responses omit executable recording and upload grants. Devices receive their signed grant through the negotiated delivery path. Read-only restricted-key responses also omit factory-reset completion credentials. */
            grant_token?: string;
            id: string;
            params: {
                [key: string]: unknown;
            } | null;
            result: {
                [key: string]: unknown;
            } | null;
            /**
             * @description Current command status. delivered means the backend selected the command for a direct or App relay response; it does not prove physical-device receipt.
             * @enum {string}
             */
            status: "pending" | "delivered" | "executed" | "failed" | "expired" | "cancelled";
            /** @enum {string} */
            type: "start_recording" | "stop_recording" | "pause_recording" | "resume_recording" | "trigger_upload" | "find_device" | "stop_find_device" | "factory_reset";
        };
        ConfigSectionDefinition: {
            defaults: {
                [key: string]: unknown;
            };
            description: string;
            levels: ("organization" | "project" | "end_user" | "device")[];
            /** @enum {string} */
            merge_strategy: "override" | "merge_deep" | "append" | "min" | "max" | "ordered_max";
            section: string;
        };
        Device: {
            battery_percent: number | null;
            binding_generation: number;
            capabilities: number;
            cloud_presence?: components["schemas"]["CloudPresence"];
            /** Format: date-time */
            created_at: string;
            end_user_id: string | null;
            firmware_version: string | null;
            /** @example dev_abc123 */
            id: string;
            /** Format: date-time */
            last_heartbeat_at: string | null;
            mac_address: string | null;
            metadata: {
                [key: string]: unknown;
            };
            /** @enum {string} */
            model: "bota_pin" | "bota_note" | "bota_pin_pro" | "bota_bean" | "bota_leaf";
            name: string | null;
            recording_state: {
                [key: string]: unknown;
            } | null;
            serial_number: string;
            settings: components["schemas"]["DeviceSettings"];
            signal_strength_dbm: number | null;
            /** @enum {string} */
            status: "unbound" | "bound";
            storage_total_mb: number | null;
            storage_used_mb: number | null;
            /** Format: date-time */
            updated_at: string;
        };
        DeviceAcknowledgeFindBindingRequest: {
            acknowledgement: string;
        };
        DeviceAcknowledgeFindBindingResponse: {
            acknowledged: boolean;
        };
        DeviceBindRequest: {
            /** @enum {string} */
            confirmation_mode?: "immediate" | "device";
            /** @enum {number} */
            country_protocol_version?: 1;
            /** @enum {string} */
            credential_delivery?: "hpke_v1";
            end_user_id: string;
            factory_proof?: {
                challenge: string;
                signature: string;
            };
            firmware_version?: string;
            pk_d?: string | null;
        };
        DeviceBindResponse: components["schemas"]["StoredDevice"] & {
            binding_attempt_id?: string;
            /** Format: date-time */
            binding_expires_at?: string;
            ble_pubkey?: string;
            cert?: {
                cert_pem: string;
                expires_at: string;
                privkey_pem: string;
                serial_hex: string;
            };
            country_preview?: {
                country_alpha2: string;
                country_revision: string;
                /** @enum {number} */
                protocol_version: 1;
                /** @enum {string} */
                source: "project";
            };
            credential_envelope: {
                data: string;
                /** @enum {string} */
                encoding: "base64url";
                /** @enum {string} */
                format: "bota-device-token-v1";
            };
        };
        DeviceCommandAcknowledgeRequest: {
            error?: {
                code: string;
                message: string;
            };
            result?: {
                accepted_candidates?: number;
                duration_seconds?: number;
                finding_stopped?: boolean;
                led_activated?: boolean;
                local_recordings_deleted?: number;
                media_duration_ms?: number;
                recording_id?: string;
                recording_uuid?: string;
                started_at?: string;
                stopped_at?: string;
                upload_operation_id?: string;
                vibration_activated?: boolean;
            };
            /** @enum {string} */
            status: "executed" | "failed";
        };
        DeviceCommandCreateRequest: {
            idempotency_key?: string;
            params?: {
                recording_uuid?: string;
            };
            /** @default 300 */
            ttl_seconds?: number;
            /** @enum {string} */
            type: "pause_recording" | "resume_recording";
        } | {
            idempotency_key?: string;
            params?: {
                max_duration_sec?: number;
                metadata?: {
                    [key: string]: unknown;
                };
                upload_immediately?: boolean;
            };
            /** @default 300 */
            ttl_seconds?: number;
            /** @enum {string} */
            type: "start_recording" | "stop_recording" | "trigger_upload";
        } | {
            idempotency_key?: string;
            /** @default {} */
            params?: {
                /** @default 10 */
                duration_seconds?: number;
                metadata?: {
                    [key: string]: unknown;
                };
            };
            /** @default 300 */
            ttl_seconds?: number;
            /** @enum {string} */
            type: "find_device";
        } | {
            idempotency_key?: string;
            /** @default {} */
            params?: {
                metadata?: {
                    [key: string]: unknown;
                };
            };
            /** @default 300 */
            ttl_seconds?: number;
            /** @enum {string} */
            type: "stop_find_device";
        };
        DeviceCommandDiscoverOffersRequest: {
            expected_binding_generation: number;
            expected_end_user_id: string;
            /** @enum {string} */
            relay_profile: "command-grant-v1";
        };
        DeviceCommandDiscoverOffersResponse: {
            data: {
                binding_generation: number;
                command_id: string;
                device_id: string;
                end_user_id: string;
                /** Format: date-time */
                expires_at: string;
                /** @enum {string} */
                profile: "command-grant-v1";
                project_id: string;
            }[];
        };
        DeviceCommandListPendingResponse: {
            data: components["schemas"]["Command"][];
        };
        DeviceCommandListResponse: {
            data: components["schemas"]["Command"][];
        };
        DeviceConfigGetResponse: {
            data: {
                [key: string]: unknown;
            };
        };
        DeviceConfigGetSectionResponse: {
            [key: string]: unknown;
        };
        DeviceConfigSetRequest: {
            [key: string]: unknown;
        };
        DeviceConfigSetResponse: {
            updated: number;
        };
        DeviceConfigSetSectionRequest: {
            [key: string]: unknown;
        };
        DeviceConfigSetSectionResponse: {
            /** @enum {number} */
            updated: 1;
        };
        DeviceConfirmBindingRequest: {
            /** @description Compatibility repeat only; omit for normal confirmation because it cannot enroll or replace the device key */
            pk_d?: string | null;
        };
        DeviceConfirmBindingResponse: components["schemas"]["StoredDevice"] & {
            country_config?: {
                binding_generation: number;
                country_alpha2: string;
                country_revision: string;
                document: {
                    data: string;
                    /** @enum {string} */
                    encoding: "base64url";
                    /** @enum {string} */
                    format: "bota-country-config-v1";
                };
                expected_firmware_version: string;
                /** @enum {number} */
                protocol_version: 1;
            };
        };
        DeviceCreateDeprovisionGrantRequest: {
            /** @description Current 16-byte device auth nonce as lowercase hexadecimal; required by nonce-bound firmware. */
            nonce_d?: string;
        };
        DeviceCreateDeprovisionGrantResponse: {
            /** Format: date-time */
            expires_at: string;
            grant_blob: string;
        };
        DeviceCreateFactoryResetGrantRequest: {
            binding_generation: number;
            command_id: string;
            nonce_d: string;
        };
        DeviceCreateFactoryResetGrantResponse: {
            /** Format: date-time */
            expires_at: string;
            grant_blob: string;
        };
        DeviceCreateFindBindingRequest: {
            expected_binding_generation: number;
            expected_end_user_id?: string;
            nonce_d: string;
        };
        DeviceCreateFindBindingResponse: {
            confirmation_blob: string;
        };
        DeviceCreateFindGrantRequest: ({
            /** @enum {string} */
            action: "start";
            /** @default 10 */
            duration_seconds?: number;
            expected_binding_generation?: number;
            expected_end_user_id?: string;
            nonce_d: string;
            /** @default 1 */
            protocol_version?: 1 | 2;
            request_id: string;
        } | {
            /** @enum {string} */
            action: "stop";
            /**
             * @default 0
             * @enum {number}
             */
            duration_seconds?: 0;
            expected_binding_generation?: number;
            expected_end_user_id?: string;
            nonce_d: string;
            /** @default 1 */
            protocol_version?: 1 | 2;
            request_id: string;
        }) | {
            command_id: string;
            expected_binding_generation: number;
            expected_end_user_id?: string;
            nonce_d: string;
            /** @enum {number} */
            protocol_version: 2;
        };
        DeviceCreateFindGrantResponse: {
            /** @enum {string} */
            action?: "start" | "stop";
            command_id?: string;
            duration_seconds?: number;
            /** Format: date-time */
            expires_at: string;
            grant_blob: string;
            request_id?: string;
        };
        DeviceCreateRecordingGrantRequest: {
            command_id: string;
            expected_binding_generation: number;
            expected_end_user_id: string;
            nonce_d: string;
            /** @enum {string} */
            profile: "command-grant-v1";
        } | {
            nonce_d?: string;
        };
        DeviceCreateRecordingGrantResponse: {
            binding_generation: number;
            command_id: string;
            device_id: string;
            end_user_id: string;
            /** Format: date-time */
            expires_at: string;
            grant_blob: string;
            /** @enum {string} */
            profile: "command-grant-v1";
            project_id: string;
        } | {
            /** Format: date-time */
            expires_at: string;
            grant_blob: string;
        };
        DeviceCreateRequest: {
            firmware_version?: string;
            mac_address?: string;
            metadata?: {
                [key: string]: unknown;
            };
            /** @enum {string} */
            model: "bota_pin" | "bota_note" | "bota_pin_pro" | "bota_bean" | "bota_leaf";
            name?: string;
            serial_number: string;
        };
        DeviceCreateWifiConfigGrantRequest: {
            /** @enum {string} */
            action: "set" | "disconnect" | "forget" | "list_saved";
            auth_nonce: string;
            binding_generation: number;
            end_user_id?: string;
            protocol_version?: 2 | 3;
        };
        DeviceCreateWifiConfigGrantResponse: {
            /** @enum {string} */
            action: "set" | "disconnect" | "forget" | "list_saved";
            auth_nonce: string;
            binding_generation: number;
            envelope_base64: string;
            /** Format: date-time */
            expires_at: string;
            /** @enum {string} */
            format: "bota-wifi-config-v2" | "bota-wifi-config-v3";
            key_base64: string;
            request_id: string;
            serial_number: string;
        };
        DeviceGetStateResponse: {
            battery_percent: number | null;
            binding_generation: number;
            client_connections: {
                reports: {
                    app_identifier?: string;
                    binding_generation: number;
                    /** Format: date-time */
                    expires_at: string;
                    /** @enum {string} */
                    platform: "ios" | "android" | "web" | "windows" | "macos" | "linux";
                    /** Format: date-time */
                    received_at: string;
                    /** @enum {number} */
                    schema_version: 1;
                    sdk_package: string;
                    sdk_version: string;
                    sequence: number;
                    /** Format: uuid */
                    session_id: string;
                    /** @enum {string} */
                    source: "ble_relay";
                }[];
                /** Format: date-time */
                server_time: string;
                /** @enum {string} */
                status: "available" | "unavailable";
            };
            cloud_presence?: components["schemas"]["CloudPresence"];
            device_id: string;
            direct_command_v1: boolean;
            /** Format: date-time */
            last_heartbeat_at: string | null;
            last_seen_by: string | null;
            /** Format: date-time */
            last_synced_at: string | null;
            last_synced_by: string | null;
            recording_state: {
                [key: string]: unknown;
            };
            storage_total_mb: number | null;
            storage_used_mb: number | null;
        };
        DeviceGetStatsResponse: {
            devices: {
                battery_percent: number | null;
                cloud_presence?: components["schemas"]["CloudPresence"];
                firmware_version: string | null;
                id: string;
                /** Format: date-time */
                last_seen_at: string | null;
                last_seen_by: string | null;
                /** Format: date-time */
                last_synced_at: string | null;
                last_synced_by: string | null;
                serial_number: string;
                storage_total_mb: number | null;
                storage_used_mb: number | null;
            }[];
            low_battery_count: number;
            never_seen_count: number;
            offline_count: number;
            online_count: number;
            storage_full_count: number;
            unknown_count: number;
        };
        DeviceListResponse: {
            data: components["schemas"]["Device"][];
            has_more: boolean;
            next_cursor?: string;
        };
        DeviceOtaAssignRequest: {
            firmware_release_id: string;
        };
        DeviceOtaCreateGrantRequest: {
            firmware_release_id: string;
        };
        DeviceOtaCreateGrantResponse: {
            /** Format: date-time */
            expires_at: string;
            grant_blob: string;
        };
        DeviceOtaGetResponse: {
            data: components["schemas"]["OtaAssignment"] | null;
        };
        DeviceOtaListHistoryResponse: {
            data: components["schemas"]["OtaAssignment"][];
        };
        DeviceSendHeartbeatRequest: {
            battery_mv?: number;
            battery_percent?: number;
            client_context?: {
                app_identifier?: string;
                binding_generation: number;
                /** @enum {string} */
                platform: "ios" | "android" | "web" | "windows" | "macos" | "linux";
                /** @enum {number} */
                schema_version: 1;
                sdk_package: string;
                sdk_version: string;
                sequence: number;
                /** Format: uuid */
                session_id: string;
            };
            connection_type?: ("wifi" | "4g" | "ble")[];
            /** @description Country configuration synchronization for protocol v1 devices; no country rollout switches or configured firmware minimum. Omission makes no observation; missing requests recovery, force requests idempotent resynchronization. Reports carry the captured confirmed binding generation. */
            country_sync?: {
                binding_generation: number;
                expected_end_user_id?: string;
                force?: boolean;
                /** @enum {number} */
                protocol_version: 1;
                state?: {
                    /** @enum {string} */
                    status: "missing";
                } | {
                    country_alpha2: string;
                    country_revision: string;
                    /** @enum {string} */
                    status: "applied";
                } | {
                    attempted_revision: string;
                    result: number;
                    /** @enum {string} */
                    status: "failed";
                };
            };
            device_name?: string;
            device_state?: string;
            diagnostics?: {
                events: {
                    event_id: string;
                    /** @enum {string} */
                    event_type: "reset" | "watchdog" | "hard_fault" | "storage" | "power" | "radio" | "security";
                    firmware_build_id: string;
                    /** @enum {string} */
                    reason_code: "watchdog_timeout" | "cpu_illegal_instruction" | "cpu_misaligned_access" | "cpu_stack_overflow" | "cpu_usage_fault" | "memory_protection_fault" | "invalid_register_read" | "invalid_register_write" | "audio_subsystem_fault" | "wireless_subsystem_fault" | "flash_mmu_fault" | "low_voltage_reset" | "storage_read_failed" | "storage_write_failed" | "radio_init_failed" | "security_check_failed" | "abnormal_reset" | "unknown_cpu_exception" | "unknown_storage_fault" | "unknown_power_fault" | "unknown_radio_fault" | "unknown_security_fault";
                    report?: {
                        breadcrumbs?: {
                            arg0?: number;
                            arg1?: number;
                            code: string;
                            delta_ms: number;
                        }[];
                        execution?: {
                            pc_trace?: string[];
                            reti?: string;
                            rets?: string;
                            task?: string;
                        };
                        fault: {
                            /** @enum {string} */
                            access_type?: "read" | "write" | "execute";
                            audio_emu?: string;
                            core_emu?: string;
                            cpu_emu?: string;
                            cpu_id: number;
                            fault_address?: string;
                            hsb_emu?: string;
                            wireless_emu?: string;
                        };
                        runtime?: {
                            heap_free_bytes?: number;
                            task_stack_remaining_bytes?: number;
                        };
                    };
                    signature?: string;
                    state_before_event?: string;
                    subsystem?: string;
                    uptime_ms: number;
                }[];
                /** @enum {number} */
                schema_version: 1;
            };
            direct_commands?: {
                binding_generation: number;
                /** @enum {string} */
                ble_relay_profile?: "command-grant-v1";
                /** @enum {number} */
                version: 1;
            };
            direct_recording?: {
                binding_generation: number;
                pause_supported: boolean;
                /** @enum {string} */
                state: "idle";
                /** @enum {number} */
                version: 1;
            } | {
                binding_generation: number;
                media_duration_ms: number;
                pause_supported: boolean;
                recording_uuid: string;
                /** @enum {string} */
                state: "recording" | "paused";
                /** @enum {number} */
                version: 1;
            };
            find_authorization?: {
                nonce_d: string;
                /** @enum {number} */
                protocol_version: 2;
            };
            firmware_version?: string;
            flags?: number;
            hardware_revision?: string;
            is_charging?: boolean;
            lifecycle_actions?: {
                binding_generation: number;
                /** @enum {number} */
                version: 1;
            };
            lte_operator?: string;
            /** @enum {string} */
            lte_status?: "off" | "searching" | "registered" | "connected" | "denied" | "no_sim" | "error" | "low_voltage" | "disabled";
            /** @description Optional v2 durable-storage receipt or explicit recovery request. No initial capability or nonce is required. After an exact stored receipt is committed, ordinary heartbeats omit this field and the server stops repeating configuration until its revision/credential/binding changes or request_config:true requests recovery. Storage confirmation does not mean WiFi connected. Only v2 is supported; malformed or retired v1 fields are ignored. */
            managed_wifi?: {
                binding_generation: number;
                delivery_id: string;
                /** @enum {string} */
                outcome: "stored";
                revision: number;
                /** @enum {number} */
                version: 2;
            } | {
                /** @enum {boolean} */
                request_config: true;
                /** @enum {number} */
                version: 2;
            };
            pending_recordings?: number;
            /** @description Optional display-only media duration. Match device_state (recording or paused). Relays must supply the current binding_generation. Device-token heartbeats may omit it. This field grants no command capability. */
            recording_activity?: {
                binding_generation?: number;
                media_duration_ms: number;
                recording_uuid: string;
                /** @enum {string} */
                state: "recording" | "paused";
                /** @enum {number} */
                version: 1;
            };
            signal_strength_dbm?: number;
            storage_total_mb?: number;
            storage_used_mb?: number;
            streaming_mode?: number;
            upload_channel?: ("wifi" | "4g" | "ble") | null;
            wifi_ssid?: string;
            /** @enum {string} */
            wifi_status?: "off" | "scanning" | "connecting" | "connected" | "connect_failed" | "no_credentials" | "disabled" | "error";
        };
        DeviceSendHeartbeatResponse: {
            /** @enum {string} */
            client_context_result?: "accepted" | "duplicate" | "stale" | "invalid" | "scope_mismatch" | "rate_limited" | "unavailable";
            config?: {
                [key: string]: unknown;
            };
            country_config?: {
                binding_generation: number;
                country_alpha2: string;
                country_revision: string;
                document: {
                    data: string;
                    /** @enum {string} */
                    encoding: "base64url";
                    /** @enum {string} */
                    format: "bota-country-config-v1";
                };
                expected_firmware_version: string;
                /** @enum {number} */
                protocol_version: 1;
            };
            /** @enum {string} */
            country_sync_result?: "accepted" | "stale_binding" | "invalid" | "unavailable";
            diagnostics_ack?: {
                accepted_event_ids: string[];
            };
            /**
             * @description Lifecycle enrollment is deferred. Finish the previously delivered reset or OTA using its original contract. If the original OTA binding or a safe retry could not be established, check the running version before assigning the update again.
             * @enum {string}
             */
            lifecycle_actions_status?: "finish_legacy_reset" | "finish_legacy_ota" | "legacy_ota_reassignment_required";
            managed_wifi?: {
                /** @description Base64 signed HPKE BOTAWIF2 snapshot: 225 + 119*N bytes. Offset 8 contains an encrypted delivery ID. Validate signature, current credential/binding, trusted UTC expiry, monotonic revision and exact duplicate content before atomic storage. Save valid configuration even if WiFi cannot connect, then report outcome:stored; never force a reconnect on receipt. Retries stop after storage confirmation. No configuration means no field; removals use an explicit newer empty snapshot. */
                envelope: string;
                revision: number;
                /** @enum {number} */
                version: 2;
            } | {
                revision: number;
                status_ack: {
                    binding_generation: number;
                    delivery_id: string;
                };
                /** @enum {number} */
                version: 2;
            };
            ota?: {
                file_size: number;
                firmware_release_id: string;
                /** @description For lifecycle_actions v1, an ES256 authorization for this assignment and exact image. Check the image and report the running version after reboot using the current credential for the same binding. */
                grant_token?: string;
                operation_id?: string;
                sha256: string;
                url: string;
                version: string;
            };
            pending_commands?: {
                /** @description For signed lifecycle reset only. Verify the signed digest, retain this credential through the wipe and use it for the completion ACK. */
                completion_token?: string;
                /** Format: date-time */
                expires_at: string | null;
                /** @description Base64-encoded 193-byte revision-2 HPKE Find Grant; direct heartbeat only. Verify and consume before queuing Control. An empty grant_token is not Find authorization. */
                find_grant_blob?: string;
                /** @description Recording and trigger_upload carry an ES256 bota-direct-command-v1 JWS. For a lifecycle_actions v1 factory_reset this field carries the ES256 bota-lifecycle-action-v1 execution grant. Enrolled firmware verifies the expected profile and rejects missing or HS256 execution authority. */
                grant_token: string;
                id: string;
                params: {
                    [key: string]: unknown;
                };
                /** @enum {string} */
                type: "start_recording" | "stop_recording" | "pause_recording" | "resume_recording" | "trigger_upload" | "find_device" | "stop_find_device" | "factory_reset";
            }[];
            /** @enum {string} */
            status: "ok";
        };
        DeviceSettings: {
            connection: {
                enabled_connections: {
                    cellular: boolean;
                    wifi: boolean;
                };
                heartbeat_enabled_connections: {
                    cellular: boolean;
                    wifi: boolean;
                };
                power_management: {
                    cellular_idle_timeout_seconds: -1 | 0 | number;
                    wifi_idle_timeout_seconds: -1 | 0 | number;
                };
                upload_network_preference: ("wifi" | "ble" | "cellular")[];
            };
            ota: {
                auto_update: {
                    enabled: boolean;
                };
                /** @enum {string} */
                source: "legacy" | "service";
            };
            processing: {
                auto_embedding: {
                    enabled: boolean;
                };
                auto_enhancement: {
                    enabled: boolean;
                    /** @enum {string} */
                    provider?: "cleanvoice";
                };
                auto_summary: {
                    enabled: boolean;
                    provider?: ("gemini" | "openai" | "claude") | null;
                    template?: string;
                };
                auto_transcription: {
                    enabled: boolean;
                    provider?: ("whisper" | "deepgram" | "assemblyai" | "elevenlabs") | null;
                };
            };
            upload: {
                /** @description Stored target; not enforced by released compatibility firmware */
                allow_roaming: boolean;
                /** @description Stored target; not enforced by released compatibility firmware */
                daily_data_limit_mb: number;
                /** @description Stored target; not enforced by released compatibility firmware */
                off_peak_hours: {
                    enabled: boolean;
                    end: string;
                    start: string;
                    timezone: string;
                } | null;
                /** @description Stored target; not enforced by released compatibility firmware */
                pause_on_low_battery: boolean;
                /** @description Stored target; released compatibility firmware uses a 512 KB full-chunk target */
                streaming_chunk_kb: number;
                streaming_enabled: boolean;
                /** @description Partial-chunk timer in seconds; 0 disables time-based flush */
                streaming_flush_interval_seconds: number;
            };
            upload_security: {
                /** @enum {string} */
                encrypted_upload_policy: "legacy_allowed" | "v2_preferred" | "v2_required";
            };
        };
        DeviceUpdateRequest: {
            firmware_version?: string;
            /** @description Compatibility field currently accepted but not persisted by the update operation */
            mac_address?: string;
            metadata?: {
                [key: string]: unknown;
            };
            name?: string;
            settings?: {
                connection?: {
                    enabled_connections?: {
                        cellular: boolean;
                        wifi: boolean;
                    };
                    heartbeat_enabled_connections?: {
                        cellular?: boolean;
                        wifi?: boolean;
                    };
                    power_management?: {
                        cellular_idle_timeout_seconds?: -1 | 0 | number;
                        wifi_idle_timeout_seconds?: -1 | 0 | number;
                    };
                    /** @description Complete ordered preference list; duplicate connection types are rejected */
                    upload_network_preference?: ("wifi" | "ble" | "cellular")[];
                };
                upload?: {
                    /** @description Stored target; not enforced by released compatibility firmware */
                    allow_roaming?: boolean;
                    /** @description Stored target; not enforced by released compatibility firmware */
                    daily_data_limit_mb?: number;
                    /** @description Stored target; not enforced by released compatibility firmware */
                    off_peak_hours?: {
                        enabled: boolean;
                        end: string;
                        start: string;
                        timezone: string;
                    };
                    /** @description Stored target; not enforced by released compatibility firmware */
                    pause_on_low_battery?: boolean;
                    /** @description Stored target; released compatibility firmware uses a 512 KB full-chunk target */
                    streaming_chunk_kb?: number;
                    streaming_enabled?: boolean;
                };
            };
        };
        DeviceUploadContextCreateRequest: {
            /** @description Canonical base64 for 16 fresh device-generated bytes */
            nonce_base64: string;
        };
        DeviceUploadContextSubmitProofRequest: {
            /** @description Canonical base64 for 116..366 opaque bytes */
            proof_base64: string;
        };
        /** @description Canonical base64 encoding of the exact 408-byte BOTAAUT2 authorization */
        EncryptedUploadV2Authorization: string;
        EncryptedUploadV2CancellationConflictError: {
            error: {
                /** @enum {string} */
                code: "encrypted_upload_v2_cancellation_conflict";
                message: string;
                param?: string;
                request_id?: string;
            };
        };
        /** @description Canonical base64 encoding of the exact 336-byte BOTARCPT completion receipt */
        EncryptedUploadV2CompletionReceipt: string;
        EncryptedUploadV2CreateConflictError: {
            error: {
                /** @enum {string} */
                code: "encrypted_upload_v2_unsupported_capability";
                message: string;
                param?: string;
                request_id?: string;
            };
        } | {
            error: {
                /** @enum {string} */
                code: "encrypted_upload_v2_session_conflict";
                message: string;
                param?: string;
                request_id?: string;
            };
        };
        EncryptedUploadV2ExpiredError: {
            error: {
                /** @enum {string} */
                code: "encrypted_upload_v2_expired";
                message: string;
                param?: string;
                request_id?: string;
            };
        };
        EncryptedUploadV2InvalidManifestError: {
            error: {
                /** @enum {string} */
                code: "validation_error";
                message: string;
                param?: string;
                request_id?: string;
            };
        } | {
            error: {
                /** @enum {string} */
                code: "encrypted_upload_v2_invalid_manifest";
                message: string;
                param?: string;
                request_id?: string;
            };
        };
        EncryptedUploadV2ManifestConflictError: {
            error: {
                /** @enum {string} */
                code: "encrypted_upload_v2_session_conflict";
                message: string;
                param?: string;
                request_id?: string;
            };
        } | {
            error: {
                /** @enum {string} */
                code: "encrypted_upload_v2_staging_missing";
                message: string;
                param?: string;
                request_id?: string;
            };
        };
        EncryptedUploadV2ManifestResult: {
            idempotent: boolean;
            /** @enum {string} */
            state: "ready" | "processing" | "published";
        };
        EncryptedUploadV2RequiredError: {
            error: {
                /** @enum {string} */
                code: "encrypted_upload_v2_required";
                message: string;
            };
        };
        EncryptedUploadV2SessionStatus: {
            authorization_base64: components["schemas"]["EncryptedUploadV2Authorization"];
            authorization_sha256: string;
            /** @enum {string} */
            channel: "ble" | "wifi" | "cellular" | "local_wifi";
            ciphertext_length: number;
            ciphertext_sha256: string;
            /** @description Whether the resumable ciphertext is fully staged. */
            complete?: boolean;
            completion_receipt_base64?: components["schemas"]["EncryptedUploadV2CompletionReceipt"];
            completion_receipt_sha256?: string;
            /** @description Contiguous staged ciphertext length in bytes. */
            current_offset?: number;
            /** Format: date-time */
            expires_at: string;
            /** @description Exact 296-byte signed logical completion, canonical base64 */
            marker_completion_receipt_base64?: string;
            marker_completion_receipt_sha256?: string;
            /**
             * @description Present on a marked local_wifi owner, including before transfer. Fetch its original marker authorization before starting local WiFi.
             * @enum {boolean}
             */
            markers_required?: true;
            owner_revision: number;
            plaintext_length?: number;
            plaintext_sha256?: string;
            /** @enum {string} */
            policy: "legacy_allowed" | "v2_preferred" | "v2_required";
            /** @enum {string} */
            profile: "encrypted_upload_v2";
            /** Format: date-time */
            published_at?: string;
            /** Format: uuid */
            session_id: string;
            /** @enum {string} */
            state: "created" | "staging" | "staged" | "ready" | "processing" | "published" | "failed" | "cancelled" | "expired";
            terminal_reason: string | null;
            /**
             * Format: uuid
             * @description The existing encrypted session ID.
             */
            upload_id?: string;
            writer_epoch?: number;
            /** @description Opaque authenticated caller identity for addressing a resumable writer handoff. */
            writer_id?: string;
        };
        EncryptedUploadV2UnavailableError: {
            error: {
                /** @enum {string} */
                code: "encrypted_upload_v2_unavailable";
                message: string;
                param?: string;
                request_id?: string;
            };
        };
        EncryptedUploadV2ValidationError: {
            error: {
                /** @enum {string} */
                code: "validation_error";
                message: string;
                param?: string;
                request_id?: string;
            };
        };
        EndUser: {
            /** Format: date-time */
            created_at: string;
            email: string | null;
            external_id: string | null;
            /** @example eu_abc123 */
            id: string;
            metadata: {
                [key: string]: unknown;
            };
            name: string | null;
            /** Format: date-time */
            updated_at: string;
        };
        EndUserConfigGetResponse: {
            data: {
                [key: string]: unknown;
            };
        };
        EndUserConfigGetSectionResponse: {
            [key: string]: unknown;
        };
        EndUserConfigSetRequest: {
            [key: string]: unknown;
        };
        EndUserConfigSetResponse: {
            updated: number;
        };
        EndUserConfigSetSectionRequest: {
            [key: string]: unknown;
        };
        EndUserConfigSetSectionResponse: {
            /** @enum {number} */
            updated: 1;
        };
        EndUserCreateRequest: {
            /** Format: email */
            email?: string;
            external_id?: string;
            metadata?: {
                [key: string]: unknown;
            };
            name?: string;
        };
        EndUserCreateUserTokenResponse: {
            connection_command: string;
            /** Format: date-time */
            created_at: string;
            end_user_id: string;
            key_hint: string;
            token: string;
        };
        EndUserErasure: {
            /** Format: date-time */
            cancelled_at: string | null;
            /** Format: date-time */
            completed_at: string | null;
            /** @description More than 50 erasures in one day in a project wait for an organization owner or admin. */
            confirmation_required: boolean;
            /** Format: date-time */
            confirmed_at: string | null;
            end_user_id: string;
            grace_days: number;
            /**
             * Format: date-time
             * @description The erasure can be cancelled until this time.
             */
            grace_expires_at: string;
            /** Format: uuid */
            id: string;
            /** Format: date-time */
            requested_at: string;
            /**
             * @description content_removed: every live copy is gone. completed: backups have expired too, up to 30 days later. delayed: a step failed and is being retried.
             * @enum {string}
             */
            status: "awaiting_confirmation" | "scheduled" | "in_progress" | "delayed" | "content_removed" | "completed" | "cancelled";
        };
        EndUserListResponse: {
            data: components["schemas"]["EndUser"][];
            has_more: boolean;
            next_cursor?: string;
        };
        EndUserTermsGetDocumentResponse: {
            document: components["schemas"]["TermsDocument"];
        };
        EndUserTermsGetResponse: {
            acceptance: components["schemas"]["TermsAcceptanceReceipt"] | null;
            acceptance_required: boolean;
            document: components["schemas"]["TermsDocument"];
            notice: components["schemas"]["TermsPresentationReceipt"] | null;
        };
        EndUserTermsListEventsResponse: {
            data: {
                /** @enum {string} */
                channel: "portal" | "bota_one" | "api";
                content_sha256: string;
                /** @enum {string} */
                event_type: "presented" | "accepted";
                /** Format: uuid */
                id: string;
                project_id: string | null;
                /** Format: date-time */
                recorded_at: string;
                subject_id: string;
                /** @enum {string} */
                subject_type: "dashboard_user" | "end_user";
                version: string;
            }[];
            has_more: boolean;
            next_cursor: string | null;
        };
        EndUserTermsRecordAcceptanceRequest: {
            /** @enum {boolean} */
            affirmative: true;
            /** @enum {string} */
            channel: "bota_one" | "api";
            content_sha256: string;
            version: string;
        };
        EndUserTermsRecordAcceptanceResponse: {
            acceptance: components["schemas"]["TermsAcceptanceReceipt"];
        };
        EndUserTermsRecordNoticeRequest: {
            /** @enum {string} */
            channel: "bota_one" | "api";
            content_sha256: string;
            version: string;
        };
        EndUserTermsRecordNoticeResponse: {
            notice: components["schemas"]["TermsPresentationReceipt"];
        };
        EndUserUpdateRequest: {
            /** Format: email */
            email?: string;
            metadata?: {
                [key: string]: unknown;
            };
            name?: string;
        };
        EndUserWrite: components["schemas"]["EndUser"] & {
            deleted_at: null;
            project_assignment_generation: number;
            project_id: string;
        };
        Error: {
            error: {
                code: string;
                message: string;
                param?: string;
                request_id?: string;
            };
        };
        FirmwareRelease: {
            /** @description The publisher explicitly permits this release to replace a higher firmware version. */
            allow_downgrade?: boolean;
            bin_file_size_bytes: number;
            /** @description SHA-256 of the .bin image, for HTTP OTA. Verify the download against it. */
            bin_sha256: string;
            changelog: string | null;
            /** Format: date-time */
            created_at: string;
            /** @example fw_3kQ9mZa7Rp2XvB4nT6yL8cW1 */
            id: string;
            /** @description Always true here — this endpoint returns published releases only. */
            is_released: boolean;
            /** @description OTA publication order within this model. Prefer sequence over display version when selecting the latest service release. */
            release_sequence?: number;
            ufw_file_size_bytes: number;
            /** @description SHA-256 of the .ufw image, used by the Bluetooth OTA path. */
            ufw_sha256: string;
            /** Format: date-time */
            updated_at: string;
            /** @example 1.0.7 */
            version: string;
        };
        Integration: {
            /** Format: date-time */
            created_at: string;
            id: string;
            is_enabled: boolean;
            last_error: string | null;
            /** Format: date-time */
            last_used_at: string | null;
            project_id: string;
            provider_name: string;
            /** @enum {string} */
            provider_type: "asr" | "llm";
            /** Format: date-time */
            updated_at: string;
        };
        MessagePart: {
            text: string;
            /** @enum {string} */
            type: "text";
        } | {
            quote?: string;
            recording_id: string;
            start_ms: number;
            /** @enum {string} */
            type: "citation";
        };
        OtaAssignment: {
            /** Format: date-time */
            applied_at: string | null;
            /** Format: date-time */
            assigned_at: string;
            /** Format: date-time */
            delivered_at: string | null;
            device_id: string;
            error_message: string | null;
            firmware_release_id: string;
            /** @example ota_7Rp2XvB4nT6yL8cW1kQ9mZa3 */
            id: string;
            /**
             * @description pending — assigned, manifest not yet handed to the device. delivered — manifest returned in a heartbeat. applied — the device reported the assigned version. failed — the device reported a failure, or a project transfer settled the assignment. cancelled — called off through DELETE /devices/{id}/ota.
             * @enum {string}
             */
            status: "pending" | "delivered" | "applied" | "failed" | "cancelled";
        };
        ProcessingConfig: {
            auto_embedding?: {
                enabled?: boolean;
            };
            auto_enhancement?: {
                enabled?: boolean;
                /** @enum {string} */
                provider?: "cleanvoice";
            };
            auto_summary?: {
                enabled?: boolean;
                /** @enum {string} */
                provider?: "gemini" | "openai" | "claude";
                template?: string;
            };
            auto_transcription?: {
                enabled?: boolean;
                /** @enum {string} */
                provider?: "whisper" | "deepgram" | "assemblyai" | "elevenlabs";
            };
        };
        ProcessingConfigResolution: {
            definition: {
                description: string;
                /** @enum {string} */
                merge_strategy: "merge_deep";
            };
            source: string;
            value: components["schemas"]["ProcessingConfig"];
        };
        ProjectIdentity: {
            is_test_mode: boolean;
            key_id: string;
            /** @enum {string} */
            key_type: "secret";
            organization_id: string;
            project_id: string;
            /** @enum {string} */
            scope_mode: "project_secret";
            scopes: null;
        } | {
            is_test_mode: boolean;
            key_id: string;
            /** @enum {string} */
            key_type: "restricted";
            organization_id: string;
            project_id: string;
            /** @enum {string} */
            scope_mode: "restricted";
            scopes: string[];
        };
        ProviderPolicyError: {
            error: {
                /** @enum {string} */
                code: "provider_route_not_approved" | "provider_credential_unavailable";
                message: string;
            };
            /** @enum {boolean} */
            retryable: false;
            session_id?: string;
        };
        Recording: {
            /** Format: uuid */
            accepted_audio_artifact_id?: string | null;
            /**
             * Format: uri
             * @description Pre-signed URL when a storage key is assigned; URL presence does not prove that the object exists or upload completion was accepted
             */
            audio_url?: string | null;
            chunk_count: number | null;
            content_sha256: string | null;
            /**
             * Format: date-time
             * @description Successful asynchronous server-side verification time; plaintext device OGG/Opus also requires valid media and declared length; null is not proof of failure
             */
            content_sha256_verified_at: string | null;
            /** Format: date-time */
            created_at: string;
            device_id: string | null;
            duration_seconds: number | null;
            end_user_id: string | null;
            /** @description Integer or canonical signed decimal string (up to 19 digits); raw PostgreSQL BIGINT values are strings. Preserve the string to avoid precision loss. */
            file_size_bytes: number | string | null;
            /** @example rec_abc123 */
            id: string;
            is_streaming: boolean;
            metadata: {
                [key: string]: unknown;
            };
            mime_type: string | null;
            name: string | null;
            processing_audio?: {
                /** Format: uuid */
                artifact_id: string;
                /** @enum {string} */
                content_type: "audio/wav";
                duration_seconds: number;
                file_size_bytes: number;
                sha256: string;
            } | null;
            /**
             * @description Immutable server-owned input policy. owner_voice_required permits processing only from the current reviewed audio artifact. Pending metadata has no audio URL; playback and processing refuse with processing_input_not_ready until publication. Not accepted on ordinary create or update.
             * @enum {string}
             */
            readonly processing_input_policy?: "legacy" | "owner_voice_required";
            /** Format: date-time */
            recorded_at: string | null;
            /** @description Generation of the stable logical recording identity */
            recording_generation: number | string | null;
            /**
             * Format: uuid
             * @description Stable device-side logical recording identity used for retry-safe creation
             */
            recording_uuid: string | null;
            /** @description Ordered, unique immediate cloud parents. Original recordings have an empty array; older deployments may omit this additive field. */
            relation_recording_ids?: string[];
            /** @enum {string} */
            source: "device" | "app_import" | "api_upload" | "derived";
            /** @enum {string} */
            status: "pending" | "streaming" | "uploaded" | "processing" | "completed" | "failed" | "integrity_failure";
            /** Format: date-time */
            updated_at: string;
            /**
             * @description Server-owned upload contract. Coordinated and BYO flows have their own admission and recovery contracts; their presence is not proof of enabled deployment. Not accepted on ordinary create.
             * @enum {string}
             */
            readonly upload_contract?: "legacy_v1" | "stream_v1" | "coordinated_v1" | "byo_v1" | "encrypted_v2" | "speech_capture_v1" | "speech_capture_v2";
            upload_method: ("ble" | "bluetooth_sync" | "local_wifi" | "wifi_upload" | "cellular_upload" | "wifi_direct" | "4g_direct" | "import" | "unknown") | null;
            voice_publication_outcome?: ("full" | "partial_accepted" | "no_usable_matching_speech") | null;
        };
        RecordingCompleteUploadRequest: {
            client_version?: string;
            content_sha256: string;
            duration_seconds?: number;
            file_size_bytes: number;
            upload_attempt_id?: string;
            upload_context: {
                /** Format: uuid */
                candidate_id: string;
                publish_revision: string;
                /** Format: uuid */
                upload_attempt_id: string;
            };
        } | {
            client_version?: string;
            content_sha256?: string;
            duration_seconds?: number;
            file_size_bytes?: number;
            upload_attempt_id?: string;
        };
        RecordingCompleteUploadResponse: components["schemas"]["Recording"] & {
            upload_receipt?: {
                /** Format: uuid */
                completion_id: string;
                encrypted_completion_receipt_base64?: string;
                /** Format: date-time */
                finalized_at: string;
                object_sha256: string;
                object_size: string;
                recording_generation: number;
                recording_id: string;
                /** Format: uuid */
                recording_uuid: string;
                source_sha256: string;
                source_size: string;
                /** Format: uuid */
                upload_attempt_id: string;
            };
        };
        RecordingCreateRequest: {
            device_id?: string;
            encryption_version?: number;
            end_user_id?: string;
            metadata?: {
                [key: string]: unknown;
            };
            name?: string;
            /** Format: date-time */
            recorded_at?: string;
            recording_generation?: number;
            /** Format: uuid */
            recording_uuid?: string;
            recover_streaming?: boolean;
            /** @enum {string} */
            source?: "device" | "app_import" | "api_upload";
            streaming?: boolean;
            /** @enum {string} */
            upload_method?: "ble" | "wifi_direct" | "4g_direct" | "import" | "unknown";
        };
        RecordingDetail: components["schemas"]["Recording"] & {
            /**
             * Format: uri
             * @description Pre-signed URL when a storage key is assigned; URL presence does not prove object existence or accepted upload completion
             */
            audio_url: string | null;
        };
        RecordingEncryptedUploadAuthorizeMarkersRequest: {
            owner_revision: number;
            /** Format: uuid */
            request_uuid: string;
        };
        RecordingEncryptedUploadAuthorizeMarkersResponse: {
            authorization_base64: string;
            authorization_sha256: string;
            context_base64: string;
            /** @enum {string} */
            profile: "recording-markers/1";
        };
        RecordingEncryptedUploadCancelRequest: {
            owner_revision: number;
        };
        RecordingEncryptedUploadCreateRequest: {
            auth_nonce_base64: string;
            binding_generation: number;
            capabilities_base64: string;
            /** @enum {string} */
            channel: "ble" | "wifi" | "cellular" | "local_wifi";
            ciphertext_length: number;
            ciphertext_sha256: string;
            device_id: string;
            local_wifi_capabilities_base64?: string;
            /** @enum {boolean} */
            markers_required?: true;
            recording_generation: number;
            recording_uuid: string;
            resume_channels?: ("ble" | "wifi" | "cellular" | "local_wifi")[];
            /** @enum {string} */
            storage_format: "bota_enc_v2";
            /** @enum {string} */
            transfer_mode?: "whole_file" | "resumable";
        };
        RecordingEncryptedUploadCreateResponse: {
            authorization_base64: components["schemas"]["EncryptedUploadV2Authorization"];
            authorization_sha256: string;
            /** Format: date-time */
            expires_at: string;
            owner_revision: number;
            /** @enum {string} */
            policy: "legacy_allowed" | "v2_preferred" | "v2_required";
            /** @enum {string} */
            profile: "encrypted_upload_v2";
            /** Format: uuid */
            session_id: string;
            staging: {
                headers: {
                    [key: string]: string;
                };
                /** @enum {string} */
                method: "PUT" | "POST";
                /** Format: uri */
                url: string;
            };
        } | {
            authorization_base64: components["schemas"]["EncryptedUploadV2Authorization"];
            authorization_sha256: string;
            /** @enum {number} */
            chunk_bytes: 1048576;
            /** Format: date-time */
            expires_at: string;
            owner_revision: number;
            /** @enum {string} */
            policy: "legacy_allowed" | "v2_preferred" | "v2_required";
            /** @enum {string} */
            profile: "encrypted_upload_v2";
            /** Format: uuid */
            session_id: string;
            /** @enum {string} */
            transfer_mode: "resumable";
            /**
             * Format: uuid
             * @description The existing encrypted session ID.
             */
            upload_id: string;
            /** @enum {string} */
            upload_method: "POST";
            /** @description Relative API path for authenticated ciphertext uploads. */
            upload_url: string;
        };
        RecordingEncryptedUploadGetMarkerAuthorizationResponse: {
            authorization_base64: string;
            authorization_sha256: string;
            context_base64: string;
            /** @enum {string} */
            profile: "recording-markers/1";
        };
        RecordingEncryptedUploadListMarkersResponse: {
            /** @enum {string} */
            state: "unsupported" | "pending";
        } | {
            markers: {
                created_at_utc_ms: string | null;
                /** Format: uuid */
                id: string;
                media_offset_ms: string;
                segment_index: number;
                segment_offset_ms: string;
                sequence: number;
            }[];
            /** @enum {string} */
            media_availability: "pending" | "available";
            next_after_sequence: number | null;
            revision: string;
            /** @enum {string} */
            state: "verified";
        };
        RecordingEncryptedUploadRecoverRequest: {
            auth_nonce_base64: string;
            capabilities_base64: string;
            /** @enum {string} */
            channel?: "wifi" | "cellular";
            /** @enum {boolean} */
            markers_required?: true;
            owner_revision: number;
            /** @enum {string} */
            reason?: "expired" | "nonce_changed" | "channel_changed";
        };
        RecordingEncryptedUploadRecoverResponse: {
            owner_revision: number;
            /** @enum {string} */
            profile: "encrypted_upload_v2";
            /** Format: uuid */
            session_id: string;
        };
        RecordingEncryptedUploadRenewStagingUrlRequest: {
            owner_revision: number;
        };
        RecordingEncryptedUploadRenewStagingUrlResponse: {
            headers: {
                [key: string]: string;
            };
            /** @enum {string} */
            method: "PUT" | "POST";
            /** Format: uri */
            url: string;
        };
        RecordingEncryptedUploadSubmitManifestRequest: {
            manifest_base64: string;
            manifest_sha256: string;
            owner_revision: number;
        };
        RecordingEncryptedUploadSubmitMarkersAcceptedResponse: {
            /** @description Exact 296-byte signed logical completion, canonical base64 */
            marker_completion_receipt_base64?: string;
            marker_completion_receipt_sha256?: string;
            marker_count: number;
            /** @enum {string} */
            profile: "recording-markers/1";
            revision: string;
            /** @enum {string} */
            state: "verified" | "completed";
        };
        RecordingEncryptedUploadSubmitMarkersRequest: {
            owner_revision: number;
            pages_base64: string[];
            seal_base64: string;
        };
        RecordingEncryptedUploadSubmitMarkersResponse: {
            /** @description Exact 296-byte signed logical completion, canonical base64 */
            marker_completion_receipt_base64?: string;
            marker_completion_receipt_sha256?: string;
            marker_count: number;
            /** @enum {string} */
            profile: "recording-markers/1";
            revision: string;
            /** @enum {string} */
            state: "verified" | "completed";
        };
        RecordingEncryptedUploadUploadChunkResponse: {
            complete: boolean;
            /** @description Contiguous staged ciphertext length in bytes. */
            current_offset: number;
            /** @enum {string} */
            result: "accepted" | "replayed" | "staged";
            /**
             * Format: uuid
             * @description The existing encrypted session ID.
             */
            upload_id: string;
            writer_epoch: number;
        };
        RecordingFinalizeAcceptedResponse: {
            control: {
                publishedObject: {
                    key: string;
                } | null;
                receipt: {
                    /** Format: uuid */
                    completion_id: string;
                    encrypted_completion_receipt_base64?: string;
                    /** Format: date-time */
                    finalized_at: string;
                    object_sha256: string;
                    object_size: string;
                    recording_generation: number;
                    recording_id: string;
                    /** Format: uuid */
                    recording_uuid: string;
                    source_sha256: string;
                    source_size: string;
                    /** Format: uuid */
                    upload_attempt_id: string;
                } | null;
                revision: string;
                /** @enum {string} */
                status: "OPEN" | "CANCELLED" | "FINALIZED";
                task: {
                    audioStarted: boolean;
                    cancelled: boolean;
                    candidateCount: number;
                    /** Format: uuid */
                    candidateId: string | null;
                    failure: {
                        /** @enum {string} */
                        code: "CONTENT_CONFLICT" | "CHECKSUM_MISMATCH" | "UNSUPPORTED_CAPABILITY" | "PAYLOAD_TOO_LARGE" | "RETRY_LIMIT" | "UPLOAD_UNAVAILABLE";
                        /** Format: date-time */
                        next_retry_at: string | null;
                        /** @enum {string} */
                        recovery_action: "wait" | "retry_complete" | "select_http_full" | "retry_candidate" | "cancel_recording";
                        retryable: boolean;
                    } | null;
                    /** Format: uuid */
                    id: string;
                    /** @enum {string} */
                    mode: "ws" | "http_stream" | "http_full";
                    paused: boolean;
                    source: {
                        sha256: string;
                        size: string;
                    } | null;
                    /** @enum {string} */
                    status: "ACTIVE" | "RETRYING" | "FAILED" | "COMPLETED" | "CANCELLED";
                };
            };
            recording_id: string;
        };
        RecordingFinalizeRequest: {
            content_sha256: string;
            final_duration_ms?: number;
            final_file_size_bytes: number;
            total_chunks: number;
            trailer_base64?: string;
            upload_context: {
                publish_revision: string;
                /** Format: uuid */
                upload_attempt_id: string;
            };
        } | {
            content_sha256?: string;
            final_duration_ms?: number;
            /** @description Client-reported expected size; finalization does not validate it and successful stitching replaces it with actual assembled bytes */
            final_file_size_bytes?: number;
            total_chunks: number;
            trailer_base64?: string;
        };
        RecordingFinalizeResponse: components["schemas"]["Recording"] | {
            control: {
                publishedObject: {
                    key: string;
                } | null;
                receipt: {
                    /** Format: uuid */
                    completion_id: string;
                    encrypted_completion_receipt_base64?: string;
                    /** Format: date-time */
                    finalized_at: string;
                    object_sha256: string;
                    object_size: string;
                    recording_generation: number;
                    recording_id: string;
                    /** Format: uuid */
                    recording_uuid: string;
                    source_sha256: string;
                    source_size: string;
                    /** Format: uuid */
                    upload_attempt_id: string;
                } | null;
                revision: string;
                /** @enum {string} */
                status: "OPEN" | "CANCELLED" | "FINALIZED";
                task: {
                    audioStarted: boolean;
                    cancelled: boolean;
                    candidateCount: number;
                    /** Format: uuid */
                    candidateId: string | null;
                    failure: {
                        /** @enum {string} */
                        code: "CONTENT_CONFLICT" | "CHECKSUM_MISMATCH" | "UNSUPPORTED_CAPABILITY" | "PAYLOAD_TOO_LARGE" | "RETRY_LIMIT" | "UPLOAD_UNAVAILABLE";
                        /** Format: date-time */
                        next_retry_at: string | null;
                        /** @enum {string} */
                        recovery_action: "wait" | "retry_complete" | "select_http_full" | "retry_candidate" | "cancel_recording";
                        retryable: boolean;
                    } | null;
                    /** Format: uuid */
                    id: string;
                    /** @enum {string} */
                    mode: "ws" | "http_stream" | "http_full";
                    paused: boolean;
                    source: {
                        sha256: string;
                        size: string;
                    } | null;
                    /** @enum {string} */
                    status: "ACTIVE" | "RETRYING" | "FAILED" | "COMPLETED" | "CANCELLED";
                };
            };
            recording_id: string;
        };
        RecordingGetChunkUploadUrlRequest: {
            file_size_bytes: number;
            upload_context: {
                publish_revision: string;
                /** Format: uuid */
                upload_attempt_id: string;
            };
        };
        RecordingGetChunkUploadUrlResponse: {
            expires_in: number;
            required_headers?: {
                [key: string]: string;
            };
            upload_context?: {
                publish_revision: string;
                /** Format: uuid */
                upload_attempt_id: string;
            };
            /** Format: uri */
            upload_url: string;
        };
        RecordingGetDownloadUrlResponse: {
            content_type: string | null;
            /** Format: uri */
            download_url: string;
            expires_in: number;
            /** @description Integer or canonical signed decimal string (up to 19 digits); raw PostgreSQL BIGINT values are strings. Preserve the string to avoid precision loss. */
            file_size_bytes: number | string | null;
        };
        RecordingGetStreamingStatusResponse: {
            authorization_expired: boolean;
            contiguous_sequence: number;
            expected_count: number | null;
            /** @enum {string} */
            profile: "recording_markers_stream_v1";
            received_count: number;
            recording_generation: number;
            recording_id: string;
            revision: string;
            /** Format: uuid */
            session_id: string;
            /** @enum {string} */
            state: "open" | "sealing" | "sealed" | "aborted";
            writer_epoch: string;
        };
        RecordingGetUploadUrlRequest: {
            content_sha256: string;
            /** @enum {string} */
            content_type?: "audio/opus" | "audio/ogg" | "audio/wav" | "audio/wave" | "audio/x-wav" | "audio/mpeg" | "audio/mp3" | "audio/mp4" | "audio/x-m4a" | "audio/aac" | "audio/flac" | "audio/webm";
            file_size_bytes: number;
            upload_context: {
                /** Format: uuid */
                candidate_id: string;
                publish_revision: string;
                /** Format: uuid */
                upload_attempt_id: string;
            };
        } | {
            /** @enum {string} */
            content_type?: "audio/opus" | "audio/ogg" | "audio/wav" | "audio/wave" | "audio/x-wav" | "audio/mpeg" | "audio/mp3" | "audio/mp4" | "audio/x-m4a" | "audio/aac" | "audio/flac" | "audio/webm";
            file_size_bytes?: number;
        };
        RecordingGetUploadUrlResponse: {
            /** Format: uuid */
            candidate_id?: string;
            content_type?: string;
            expires_in: number;
            required_headers?: {
                [key: string]: string;
            };
            /** Format: uuid */
            upload_attempt_id?: string;
            upload_context?: {
                /** Format: uuid */
                candidate_id: string;
                publish_revision: string;
                /** Format: uuid */
                upload_attempt_id: string;
            };
            /** @example up_... */
            upload_token?: string;
            /** Format: uri */
            upload_url: string;
        };
        RecordingHighlight: {
            attachments: {
                attachment_id: string;
                /** @enum {string} */
                content_type: "image/jpeg" | "image/png";
            }[];
            highlight_id: string;
            is_highlighted: boolean;
            /** @description Integer milliseconds from the start of the original audio, excluding pauses. */
            media_offset_ms: number;
            /** @description Position in the selected audio. A null value cannot be used for seeking. */
            playback_offset_ms: number | null;
            position_locked: boolean;
            revision: number;
            text: string;
        };
        RecordingHighlightAttachImageRequest: {
            /** @enum {string} */
            content_type: "image/jpeg" | "image/png";
            data_base64: string;
        };
        RecordingHighlightAttachImageResponse: {
            attachment_id: string;
            /** @enum {string} */
            content_type: "image/jpeg" | "image/png";
        };
        RecordingHighlightGetImageResponse: {
            /** @enum {string} */
            content_type: "image/jpeg" | "image/png";
            data_base64: string;
        };
        RecordingHighlightListResponse: {
            audio_artifact_id: string | null;
            can_write: boolean;
            /** @enum {string} */
            device_state: "verified" | "pending" | "unsupported";
            highlights: components["schemas"]["RecordingHighlight"][];
            live_media_offset_ms: number | null;
            recording_id: string;
        };
        RecordingHighlightSaveRequest: {
            expected_revision: number;
            is_highlighted: boolean;
            media_offset_ms: number;
            text: string;
        };
        RecordingListItem: components["schemas"]["Recording"] & {
            summary_status: ("pending" | "processing" | "completed" | "failed") | null;
            transcription_status: ("pending" | "processing" | "completed" | "failed") | null;
        };
        RecordingListMarkersResponse: {
            /** @enum {string} */
            state: "unsupported" | "pending";
        } | {
            markers: {
                created_at_utc_ms: string | null;
                /** Format: uuid */
                id: string;
                media_offset_ms: string;
                segment_index: number;
                segment_offset_ms: string;
                sequence: number;
            }[];
            /** @enum {string} */
            media_availability: "pending" | "available";
            next_after_sequence: number | null;
            revision: string;
            /** @enum {string} */
            state: "verified";
        };
        RecordingListResponse: {
            data: components["schemas"]["RecordingListItem"][];
            has_more: boolean;
            next_cursor?: string;
            /** @description Count of all matching recordings before the page cursor is applied */
            total: number;
        };
        RecordingMarkerAIContext: {
            marker_revision: string;
            recording_generation: number;
            recording_id: string;
            /** @description SHA-256 of raw canonical snapshot bytes, without a domain prefix */
            snapshot_sha256: string;
            transcription_id: string;
            /** @description Summary context pins the completed transcription version */
            transcription_version?: string;
        };
        RecordingMarkerAnnotation: {
            /** Format: uuid */
            id: string;
            media_offset_ms: string;
            segment_index: number;
            segment_offset_ms: string;
            sequence: number;
            /** @description Zero-based matching ASR intervals; empty means no matching transcript text, not inferred speech */
            transcript_segment_indices: number[];
        };
        RecordingRelayUploadResponse: {
            /** @enum {boolean} */
            ble_e2e_encrypted: true;
            file_size_bytes: number;
            id: string;
            /** @enum {string} */
            status: "uploaded";
        };
        RecordingSearchRequest: {
            end_user_id?: string;
            limit?: number;
            query: string;
            /** Format: date-time */
            recorded_after?: string;
            /** Format: date-time */
            recorded_before?: string;
            recording_ids?: string[];
        };
        RecordingSearchResponse: {
            results: components["schemas"]["SearchResult"][];
        };
        SearchResult: {
            /** @example chk_abc123 */
            chunk_id: string;
            chunk_text: string;
            /** @example 761200 */
            end_ms: number;
            /** Format: date-time */
            recorded_at: string | null;
            /** @example rec_abc123 */
            recording_id: string;
            score: number;
            speaker: string | null;
            /** @example 754000 */
            start_ms: number;
            /** @example txn_abc123 */
            transcription_id: string;
        };
        Session: {
            active_leaf_message_id: string | null;
            /** Format: date-time */
            created_at: string;
            end_user_id: string;
            /** @example as_abc123 */
            id: string;
            /** Format: date-time */
            last_message_at: string;
            last_model: string | null;
            last_provider: string | null;
            message_count: number;
            scope: {
                recording_ids: string[];
                recording_title: string | null;
                /** @enum {string} */
                type: "recording" | "library" | "selected" | "folder";
            };
            title: string;
            /** Format: date-time */
            updated_at: string;
        };
        StoredDevice: {
            battery_percent: number | null;
            binding_generation: number;
            capabilities: number;
            cloud_presence?: components["schemas"]["CloudPresence"];
            /** Format: date-time */
            created_at: string;
            end_user_id: string | null;
            firmware_version: string | null;
            /** @example dev_abc123 */
            id: string;
            /** Format: date-time */
            last_heartbeat_at: string | null;
            mac_address: string | null;
            metadata: {
                [key: string]: unknown;
            };
            /** @enum {string} */
            model: "bota_pin" | "bota_note" | "bota_pin_pro" | "bota_bean" | "bota_leaf";
            name: string | null;
            recording_state: {
                [key: string]: unknown;
            } | null;
            serial_number: string;
            /** @description Stored settings; use GET /devices/{id} for resolved configuration */
            settings: {
                [key: string]: unknown;
            };
            signal_strength_dbm: number | null;
            /** @enum {string} */
            status: "unbound" | "bound";
            storage_total_mb: number | null;
            storage_used_mb: number | null;
            /** Format: date-time */
            updated_at: string;
        };
        Summary: {
            /**
             * @description AI-generated summary text. Preserve when exporting or redistributing the output.
             * @enum {boolean}
             */
            ai_generated: true;
            /** Format: date-time */
            completed_at: string | null;
            /** Format: date-time */
            created_at: string;
            custom_prompt: string | null;
            derived_context?: {
                [key: string]: unknown;
            } | null;
            /** @description Frozen fresh transcript and highlight annotations used by this summary */
            derived_transcript_input?: {
                [key: string]: unknown;
            } | null;
            error_message: string | null;
            /** @example sum_abc123 */
            id: string;
            marker_annotations?: components["schemas"]["RecordingMarkerAnnotation"][] | null;
            marker_context?: components["schemas"]["RecordingMarkerAIContext"] | null;
            /** @description True only for a job bound to a verified published marker set; not a completion or deletion proof */
            marker_required?: boolean;
            output: {
                [key: string]: unknown;
            } | null;
            project_id: string;
            provider: string | null;
            /** Format: date-time */
            started_at: string | null;
            /** @enum {string} */
            status: "pending" | "processing" | "completed" | "failed";
            template_id: string | null;
            transcription_id: string;
            /** Format: date-time */
            updated_at: string;
        };
        SummaryCreateRequest: {
            prompt?: string;
            /** @enum {string} */
            provider?: "gemini" | "openai" | "claude";
            template_id?: string;
            transcription_id: string;
        };
        SummaryListResponse: {
            data: components["schemas"]["Summary"][];
            has_more: boolean;
            next_cursor?: string;
        };
        SummaryTemplate: {
            /** Format: date-time */
            created_at: string;
            description: string | null;
            display_name: string;
            id: string;
            is_active: boolean;
            is_system: boolean;
            /** Format: date-time */
            last_used_at?: string | null;
            name: string;
            organization_id: string | null;
            output_schema: {
                [key: string]: unknown;
            } | null;
            system_prompt: string;
            /** Format: date-time */
            updated_at: string;
            usage_count?: number;
            user_prompt_template: string;
        };
        TermsAcceptanceReceipt: {
            /** Format: date-time */
            accepted_at: string;
            /** @enum {string} */
            channel: "portal" | "bota_one" | "api";
            content_sha256: string;
            /** Format: uuid */
            id: string;
            project_id: string | null;
            subject_id: string;
            /** @enum {string} */
            subject_type: "dashboard_user" | "end_user";
            version: string;
        };
        TermsDocument: {
            content_sha256: string;
            content_text: string;
            /** Format: date-time */
            effective_at: string | null;
            /** Format: uri */
            source_url: string;
            title: string;
            version: string;
        };
        TermsPresentationReceipt: {
            /** @enum {string} */
            channel: "portal" | "bota_one" | "api";
            content_sha256: string;
            /** Format: uuid */
            id: string;
            /** Format: date-time */
            presented_at: string;
            version: string;
        };
        Transcription: {
            /**
             * @description AI-generated transcript text; does not describe the original recorded audio. Preserve when exporting or redistributing the transcript.
             * @enum {boolean}
             */
            ai_generated: true;
            /** Format: date-time */
            completed_at: string | null;
            /** @description Number or raw PostgreSQL DECIMAL(4,3) string with three fractional digits, including the PostgreSQL NaN sentinel. No probability-range constraint is imposed. */
            confidence: number | string | "NaN" | null;
            /** Format: date-time */
            created_at: string;
            /** @description Derived highlights mapped to this fresh transcript */
            derived_annotations?: {
                [key: string]: unknown;
            }[] | null;
            /** @description Frozen server-published derivation for edited audio */
            derived_context?: {
                [key: string]: unknown;
            } | null;
            error_message: string | null;
            full_text: string | null;
            /** @example txn_abc123 */
            id: string;
            language: string | null;
            marker_annotations?: components["schemas"]["RecordingMarkerAnnotation"][] | null;
            marker_context?: components["schemas"]["RecordingMarkerAIContext"] | null;
            /** @description True only for a job bound to a verified published marker set; not a completion or deletion proof */
            marker_required?: boolean;
            provider: string | null;
            recording_id: string;
            segments: components["schemas"]["TranscriptionSegment"][] | null;
            /** Format: date-time */
            started_at: string | null;
            /** @enum {string} */
            status: "pending" | "processing" | "completed" | "failed";
            /** @description Immutable server-issued version after marked transcription completion; null for ordinary legacy rows */
            transcript_version?: string | null;
            /** Format: date-time */
            updated_at: string;
            word_count: number | null;
        };
        TranscriptionCreateRequest: {
            language?: string;
            /** @enum {string} */
            provider?: "whisper" | "deepgram" | "assemblyai" | "elevenlabs";
            recording_id: string;
        };
        TranscriptionListResponse: {
            data: components["schemas"]["Transcription"][];
            has_more: boolean;
            next_cursor?: string;
        };
        TranscriptionSegment: {
            confidence?: number;
            end: number;
            speaker?: string;
            start: number;
            text: string;
        };
        UploadChunksMissingError: {
            error: {
                /** @enum {string} */
                code: "upload_chunks_missing";
                message: string;
                missing_ranges: {
                    end: number;
                    start: number;
                }[];
                request_id?: string;
            };
        };
        UploadContextStatus: {
            /** @description Exact opaque 196-byte signed challenge; immutable across retries */
            challenge_base64: string;
            /** Format: uuid */
            context_id: string;
            /** Format: date-time */
            expires_at: string;
            /** @description Exact opaque 264-byte signed result, only after worker credential verification */
            result_base64: string | null;
            /** @enum {string} */
            state: "challenge" | "pending" | "complete";
        };
    };
    responses: {
        /** @description Organization access is temporarily locked while an organization deletion request is active. The organization owner may cancel the request through the dashboard during the grace period. */
        AuthenticatedEndUserWriteOrganizationAccessQuarantined: {
            headers: {
                /** @description Quarantine responses must not be cached. */
                "Cache-Control"?: "no-store";
                /** @description Standard limiter request quota when evaluated. */
                "RateLimit-Limit"?: string;
                /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                "RateLimit-Policy"?: string;
                /** @description Remaining requests in the standard limiter window when evaluated. */
                "RateLimit-Remaining"?: string;
                /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                "RateLimit-Reset"?: string;
                /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                "X-RateLimit-Limit"?: string;
                /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                "X-RateLimit-Remaining"?: string;
                /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                "X-RateLimit-Reset"?: string;
                /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                "X-RateLimit-Tier"?: string;
                /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                "X-Request-Id"?: string;
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    error: {
                        /** @constant */
                        code: "organization_access_quarantined";
                        /** @constant */
                        message: "Organization access is temporarily locked";
                        request_id?: string;
                    };
                };
            };
        };
        /** @description Organization access is temporarily locked while an organization deletion request is active. The organization owner may cancel the request through the dashboard during the grace period. */
        AuthenticatedReadOrganizationAccessQuarantined: {
            headers: {
                /** @description Quarantine responses must not be cached. */
                "Cache-Control"?: "no-store";
                /** @description Standard limiter request quota when evaluated. */
                "RateLimit-Limit"?: string;
                /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                "RateLimit-Policy"?: string;
                /** @description Remaining requests in the standard limiter window when evaluated. */
                "RateLimit-Remaining"?: string;
                /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                "RateLimit-Reset"?: string;
                /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                "X-RateLimit-Limit"?: string;
                /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                "X-RateLimit-Remaining"?: string;
                /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                "X-RateLimit-Reset"?: string;
                /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                "X-RateLimit-Tier"?: string;
                /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                "X-Request-Id"?: string;
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    error: {
                        /** @constant */
                        code: "organization_access_quarantined";
                        /** @constant */
                        message: "Organization access is temporarily locked";
                        request_id?: string;
                    };
                };
            };
        };
        /** @description Organization access is temporarily locked while an organization deletion request is active. The organization owner may cancel the request through the dashboard during the grace period. */
        OrganizationAccessQuarantined: {
            headers: {
                /** @description Quarantine responses must not be cached. */
                "Cache-Control"?: "no-store";
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    error: {
                        /** @constant */
                        code: "organization_access_quarantined";
                        /** @constant */
                        message: "Organization access is temporarily locked";
                        request_id?: string;
                    };
                };
            };
        };
    };
    parameters: never;
    requestBodies: never;
    headers: {
        /** @description Standard limiter request quota when evaluated. */
        AuthenticatedReadRateLimitLimit: string;
        /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
        AuthenticatedReadRateLimitPolicy: string;
        /** @description Remaining requests in the standard limiter window when evaluated. */
        AuthenticatedReadRateLimitRemaining: string;
        /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
        AuthenticatedReadRateLimitReset: string;
        /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
        AuthenticatedReadXRateLimitLimit: string;
        /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
        AuthenticatedReadXRateLimitRemaining: string;
        /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
        AuthenticatedReadXRateLimitReset: string;
        /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
        AuthenticatedReadXRateLimitTier: string;
        /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
        AuthenticatedReadXRequestId: string;
    };
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getAskSessions: {
        parameters: {
            query?: {
                cursor?: string;
                end_user_id?: string;
                limit?: number;
                q?: string;
                recording_id?: string;
                scope_type?: "recording" | "library" | "selected" | "folder";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description List of sessions */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["Session"][];
                        has_more: boolean;
                        next_cursor?: string;
                    };
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postAskSessions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    end_user_id?: string;
                    initial_message?: {
                        content: string;
                        context_refs?: {
                            id: string;
                            /** @enum {string} */
                            type: "recording";
                        }[];
                        /** @enum {string} */
                        provider?: "gemini" | "openai" | "claude";
                        stream?: boolean;
                    };
                    scope: {
                        recording_id: string;
                        /** @enum {string} */
                        type: "recording";
                    } | {
                        /** @enum {string} */
                        type: "library";
                    } | {
                        recording_ids: string[];
                        /** @enum {string} */
                        type: "selected";
                    };
                    stream?: boolean;
                    title?: string;
                };
            };
        };
        responses: {
            /** @description Assistant answer, or SSE when stream=true. Reconnect by reading persisted state; disconnect does not cancel generation. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        message: components["schemas"]["AskMessage"];
                        /** @example as_abc123 */
                        session_id: string;
                        sources: components["schemas"]["SearchResult"][];
                    };
                    "text/event-stream": string;
                };
            };
            /** @description Empty session created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Session"];
                };
            };
            /** @description Validation error or missing end_user_id */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The idempotency key conflicts, recording transcription is unavailable, or the exact provider route is not approved or its pinned credential is unavailable. When streaming has already begun, provider-policy denial is sent as an SSE error event with status 409. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["ProviderPolicyError"];
                };
            };
            /** @description Prompt too long */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description LLM provider request failed; the persisted session can be retried */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AskProviderError"];
                };
            };
        };
    };
    getAskSessionsById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Session details */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Session"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteAskSessionsById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    patchAskSessionsById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    title: string;
                };
            };
        };
        responses: {
            /** @description Updated session */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Session"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postAskSessionsByIdActiveLeaf: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    message_id: string;
                };
            };
        };
        responses: {
            /** @description Active branch selected; no model generation */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Session"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getAskSessionsByIdMessages: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Messages, oldest first */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["AskMessage"][];
                        has_more: boolean;
                        next_cursor?: string;
                    };
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postAskSessionsByIdMessages: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    content: string;
                    context_refs?: {
                        id: string;
                        /** @enum {string} */
                        type: "recording";
                    }[];
                    /** @enum {string} */
                    provider?: "gemini" | "openai" | "claude";
                    stream?: boolean;
                };
            };
        };
        responses: {
            /** @description Assistant answer, or SSE when stream=true. Reconnect by reading persisted state; disconnect does not cancel generation. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        message: components["schemas"]["AskMessage"];
                        /** @example as_abc123 */
                        session_id: string;
                        sources: components["schemas"]["SearchResult"][];
                    };
                    "text/event-stream": string;
                };
            };
            /** @description Validation error or missing end_user_id */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording or session not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The idempotency key conflicts, recording transcription is unavailable, or the exact provider route is not approved or its pinned credential is unavailable. When streaming has already begun, provider-policy denial is sent as an SSE error event with status 409. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["ProviderPolicyError"];
                };
            };
            /** @description Prompt too long */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description LLM provider request failed; the persisted session can be retried */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AskProviderError"];
                };
            };
        };
    };
    postAskSessionsByIdMessagesByMessageIdEdit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                messageId: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    content: string;
                    context_refs?: {
                        id: string;
                        /** @enum {string} */
                        type: "recording";
                    }[];
                    /** @enum {string} */
                    provider?: "gemini" | "openai" | "claude";
                    stream?: boolean;
                };
            };
        };
        responses: {
            /** @description Assistant answer, or SSE when stream=true. Reconnect by reading persisted state; disconnect does not cancel generation. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        message: components["schemas"]["AskMessage"];
                        /** @example as_abc123 */
                        session_id: string;
                        sources: components["schemas"]["SearchResult"][];
                    };
                    "text/event-stream": string;
                };
            };
            /** @description Validation error or missing end_user_id */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording or session not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The idempotency key conflicts, recording transcription is unavailable, or the exact provider route is not approved or its pinned credential is unavailable. When streaming has already begun, provider-policy denial is sent as an SSE error event with status 409. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["ProviderPolicyError"];
                };
            };
            /** @description Prompt too long */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description LLM provider request failed; the persisted session can be retried */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AskProviderError"];
                };
            };
        };
    };
    postAskSessionsByIdMessagesByMessageIdRegenerate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                messageId: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    provider?: "gemini" | "openai" | "claude";
                    stream?: boolean;
                };
            };
        };
        responses: {
            /** @description Assistant answer, or SSE when stream=true. Reconnect by reading persisted state; disconnect does not cancel generation. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        message: components["schemas"]["AskMessage"];
                        /** @example as_abc123 */
                        session_id: string;
                        sources: components["schemas"]["SearchResult"][];
                    };
                    "text/event-stream": string;
                };
            };
            /** @description Validation error or missing end_user_id */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording or session not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The idempotency key conflicts, recording transcription is unavailable, or the exact provider route is not approved or its pinned credential is unavailable. When streaming has already begun, provider-policy denial is sent as an SSE error event with status 409. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["ProviderPolicyError"];
                };
            };
            /** @description Prompt too long */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description LLM provider request failed; the persisted session can be retried */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AskProviderError"];
                };
            };
        };
    };
    postAskSessionsByIdStop: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    run_id: string;
                };
            };
        };
        responses: {
            /** @description Cancellation requested; empty body */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getAuthIdentity: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Verified project credential metadata */
            200: {
                headers: {
                    /** @description Identity responses must not be cached. */
                    "Cache-Control"?: "no-store";
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProjectIdentity"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Project secret or restricted key required */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Resolved configuration with source metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: {
                            [key: string]: unknown;
                        };
                    };
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    putConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Sections updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        updated: number;
                    };
                };
            };
            /** @description Invalid configuration */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getConfigBySection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                section: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Resolved section with value and source metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    putConfigBySection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                section: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Section updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {number} */
                        updated: 1;
                    };
                };
            };
            /** @description Invalid configuration */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteConfigBySection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                section: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Override deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getConfigProcessing: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Resolved processing configuration */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProcessingConfigResolution"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    putConfigProcessing: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["ProcessingConfig"];
            };
        };
        responses: {
            /** @description Processing configuration updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {number} */
                        updated: 1;
                    };
                };
            };
            /** @description Validation error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Idempotency key conflicts with another request */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteConfigProcessing: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getConfigSchema: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Registered configuration sections */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["ConfigSectionDefinition"][];
                    };
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getConfigSchemaBySection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                section: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Configuration section definition */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConfigSectionDefinition"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevices: {
        parameters: {
            query?: {
                cursor?: string;
                /** @description Exact scalar text; NUL characters are not accepted. */
                end_user_id?: string;
                limit?: number;
                /** @description Exact scalar text; NUL characters are not accepted. */
                serial_number?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description List of devices */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceListResponse"];
                };
            };
            /** @description Invalid pagination or supported date filters */
            400: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description A returned device no longer has configuration in the expected project */
            404: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postDevices: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceCreateRequest"];
            };
        };
        responses: {
            /** @description Device registered */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoredDevice"];
                };
            };
            /** @description Validation error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Device already registered */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Device details */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Device"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    deleteDevicesById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Backend device deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    patchDevicesById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceUpdateRequest"];
            };
        };
        responses: {
            /** @description Updated device */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Device"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdBind: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceBindRequest"];
            };
        };
        responses: {
            /** @description Device bound with token */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceBindResponse"];
                };
            };
            /** @description Invalid key or device_identity_mismatch/device_identity_revoked; encrypted delivery unavailable */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Device already bound */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdBindByBindingAttemptIdAbort: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                bindingAttemptId: string;
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Binding attempt aborted or already inactive */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdBindByBindingAttemptIdConfirm: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                bindingAttemptId: string;
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceConfirmBindingRequest"];
            };
        };
        responses: {
            /** @description Binding confirmed */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceConfirmBindingResponse"];
                };
            };
            /** @description Binding attempt expired or inactive */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Device binding changed before confirmation */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesByIdCommands: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description List of commands */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCommandListResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdCommands: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceCommandCreateRequest"];
            };
        };
        responses: {
            /** @description Command queued */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Command"];
                };
            };
            /** @description Invalid request, unbound device, or offline device */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Command conflicts with device or in-flight state */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesByIdCommandsByCommandId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                commandId: string;
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Existing command report; sensitive fields depend on caller permissions. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Command"];
                };
            };
            /** @description Command not found in authenticated project */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteDevicesByIdCommandsByCommandId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                commandId: string;
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Command cancelled */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Command"];
                };
            };
            /** @description Command cannot be cancelled in its current state */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdCommandsByCommandIdAck: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The original cmd_* ID, or find_ followed by 32 lowercase hex characters from the verified queued Find grant. The Find receipt requires the target device token and returns the original command. */
                commandId: string;
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceCommandAcknowledgeRequest"];
            };
        };
        responses: {
            /** @description Command acknowledged */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Command"];
                };
            };
            /** @description Command cannot be acknowledged in its current state */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Acknowledgement credential cannot finalize this command */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Delivery, binding or prior result conflicts with this acknowledgement */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesByIdCommandsPending: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Commands selected for relay */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCommandListPendingResponse"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdCommandsPending: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeviceCommandDiscoverOffersRequest"];
            };
        };
        responses: {
            /** @description Current relay offers */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCommandDiscoverOffersResponse"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The target binding changed */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesByIdConfig: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Resolved configuration with source metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceConfigGetResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    putDevicesByIdConfig: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeviceConfigSetRequest"];
            };
        };
        responses: {
            /** @description Sections updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceConfigSetResponse"];
                };
            };
            /** @description Invalid configuration */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesByIdConfigBySection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                section: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Resolved section with value and source metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceConfigGetSectionResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    putDevicesByIdConfigBySection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                section: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeviceConfigSetSectionRequest"];
            };
        };
        responses: {
            /** @description Section updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceConfigSetSectionResponse"];
                };
            };
            /** @description Invalid configuration */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteDevicesByIdConfigBySection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                section: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Override deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdDeprovisionGrant: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceCreateDeprovisionGrantRequest"];
            };
        };
        responses: {
            /** @description Deprovision grant created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCreateDeprovisionGrantResponse"];
                };
            };
            /** @description Device has no registered public key or nonce is invalid */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdEncryptedUploadV2Contexts: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Exact device ID, or me for a device token */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceUploadContextCreateRequest"];
            };
        };
        responses: {
            /** @description Persisted signed challenge */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UploadContextStatus"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized or binding no longer eligible */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Context conflict or active-attempt limit */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesByIdEncryptedUploadV2ContextsByContextId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                contextId: string;
                /** @description Exact device ID, or me for a device token */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Current context */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UploadContextStatus"];
                };
            };
            /** @description Context expired or no longer eligible */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdEncryptedUploadV2ContextsByContextIdProof: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                contextId: string;
                /** @description Exact device ID, or me for a device token */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceUploadContextSubmitProofRequest"];
            };
        };
        responses: {
            /** @description Exact completed retry */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UploadContextStatus"];
                };
            };
            /** @description Proof pending worker verification */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UploadContextStatus"];
                };
            };
            /** @description Invalid proof framing */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Context expired or no longer eligible */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Different proof already accepted */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdFactoryResetGrant: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceCreateFactoryResetGrantRequest"];
            };
        };
        responses: {
            /** @description Reset grant created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCreateFactoryResetGrantResponse"];
                };
            };
            /** @description Invalid nonce, wrong action/device, expired command or stale binding generation */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential cannot authorize destructive reset */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description This device obtains signed reset authority through its direct lifecycle heartbeat */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdFindBinding: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceCreateFindBindingRequest"];
            };
        };
        responses: {
            /** @description Find binding result */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCreateFindBindingResponse"];
                };
            };
            /** @description Invalid or unconfirmed current binding */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential lacks devices:write */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdFindBindingAck: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceAcknowledgeFindBindingRequest"];
            };
        };
        responses: {
            /** @description Find binding result */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceAcknowledgeFindBindingResponse"];
                };
            };
            /** @description Invalid or unconfirmed current binding */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential lacks devices:write */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdFindGrant: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceCreateFindGrantRequest"];
            };
        };
        responses: {
            /** @description Find grant created. The queued-command form also returns the exact control fields from the selected command. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCreateFindGrantResponse"];
                };
            };
            /** @description Invalid action, nonce, request ID, duration or current binding */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential lacks devices:write */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Queued Find is no longer eligible for this delivery */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdGrant: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceCreateRecordingGrantRequest"];
            };
        };
        responses: {
            /** @description Device-bound BLE grant */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCreateRecordingGrantResponse"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The requested BLE profile or queued command is ineligible for the current binding and credential */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdHeartbeat: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceSendHeartbeatRequest"];
            };
        };
        responses: {
            /** @description Heartbeat accepted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceSendHeartbeatResponse"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesByIdOta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Most recent assignment, or null */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceOtaGetResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdOta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceOtaAssignRequest"];
            };
        };
        responses: {
            /** @description Assignment created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OtaAssignment"];
                };
            };
            /** @description Unknown device, or no published release with that id */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description This device already has an assignment in flight */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteDevicesByIdOta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Assignment cancelled */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OtaAssignment"];
                };
            };
            /** @description Unknown device, or nothing in flight to cancel */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdOtaGrant: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceOtaCreateGrantRequest"];
            };
        };
        responses: {
            /** @description Device- and release-bound grant */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceOtaCreateGrantResponse"];
                };
            };
            /** @description Invalid request, unenrolled device, incompatible release, or missing Bluetooth image */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Insufficient scope or unsupported credential type */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description This device obtains signed OTA authority through its direct lifecycle heartbeat */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesByIdOtaHistory: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Assignments, newest first */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceOtaListHistoryResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdReset: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Factory reset accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Command"];
                };
            };
            /** @description Update firmware first */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Device must be bound before a new factory reset can be created */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesByIdState: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Device state */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceGetStateResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdUnbind: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Device unbound */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoredDevice"];
                };
            };
            /** @description Device is not bound or a factory reset is still in progress */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesByIdWifiConfigGrant: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeviceCreateWifiConfigGrantRequest"];
            };
        };
        responses: {
            /** @description Ephemeral WiFi configuration authority; Cache-Control: no-store */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCreateWifiConfigGrantResponse"];
                };
            };
            /** @description Invalid request, device_identity_not_enrolled, device_identity_revoked, device_identity_mismatch or device_binding_proof_unavailable */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Current WiFi configuration authority unavailable */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postDevicesClaim: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Retired. Use encrypted device binding; no credentials are issued. */
            410: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getDevicesStats: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Stored fleet observations, not a fresh physical availability test */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceGetStatsResponse"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getEndUserErasures: {
        parameters: {
            query?: {
                cursor?: string;
                end_user_id?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Erasures of the project */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["EndUserErasure"][];
                        has_more: boolean;
                        next_cursor?: string;
                    };
                };
            };
            /** @description Invalid input */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Key type or scope denied, or erasures are not available in this environment */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postEndUserErasures: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    end_user_id: string;
                    /** @default 7 */
                    grace_days?: 0 | 7;
                };
            };
        };
        responses: {
            /** @description Erasure accepted or already under way */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserErasure"];
                };
            };
            /** @description Invalid input */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Key type or scope denied, or erasures are not available in this environment */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such erasure or end user in this project */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getEndUserErasuresById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Current state */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserErasure"];
                };
            };
            /** @description Invalid input */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Key type or scope denied, or erasures are not available in this environment */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such erasure or end user in this project */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postEndUserErasuresByIdCancel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Cancelled */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserErasure"];
                };
            };
            /** @description Invalid input */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Key type or scope denied, or erasures are not available in this environment */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such erasure or end user in this project */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The erasure can no longer be cancelled */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getEndUserErasuresByIdReceipt: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Receipt as of now */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** Format: date-time */
                        approved_at: string;
                        /** Format: uuid */
                        approved_by_user_id: string | null;
                        /** @enum {string} */
                        basis?: "request" | "restore";
                        /** Format: date-time */
                        cancelled_at: string | null;
                        /** Format: date-time */
                        completed_at: string | null;
                        end_user_id?: string;
                        events: {
                            boundary: string | null;
                            from: string | null;
                            /** Format: date-time */
                            occurred_at: string;
                            reason: string | null;
                            to: string | null;
                            type: string | null;
                        }[];
                        /** Format: date-time */
                        generated_at: string;
                        /** Format: date-time */
                        grace_expires_at: string;
                        inventory: {
                            /** Format: date-time */
                            active_copies_purged_at: string | null;
                            digest: string | null;
                            /** Format: date-time */
                            late_writes_until: string;
                            project_count: number;
                        } | null;
                        kept?: {
                            item: string;
                            reason: string;
                        }[];
                        legal_holds: {
                            boundaries: string[];
                            /** Format: uuid */
                            id: string;
                            /** Format: date-time */
                            placed_at: string;
                            /** Format: date-time */
                            released_at: string | null;
                            /** Format: date-time */
                            review_due_at: string;
                            state: string | null;
                        }[];
                        organization_id: string;
                        policy_version: string;
                        project_id?: string;
                        provider_copy_states: {
                            confirmation_kind: string | null;
                            count: number;
                            state: string | null;
                        }[];
                        /** Format: date-time */
                        purge_started_at: string | null;
                        removed?: {
                            count: number;
                            kind: string;
                        }[];
                        /** Format: uuid */
                        request_id: string;
                        /** Format: date-time */
                        requested_at: string;
                        requested_by_api_key_id?: string | null;
                        /** Format: uuid */
                        requested_by_user_id: string | null;
                        /** @enum {string} */
                        scope_kind?: "organization" | "project" | "end_user";
                        scope_version: string;
                        sha256: string;
                        /** @enum {string} */
                        state: "pending" | "completed" | "cancelled";
                        systems: {
                            attempts: number;
                            boundary: string;
                            /** Format: date-time */
                            completed_at: string | null;
                            evidence_reference: string | null;
                            failure_code: string | null;
                            /** Format: date-time */
                            next_attempt_at: string | null;
                            retries: number;
                            state: string;
                            /** Format: date-time */
                            updated_at: string | null;
                        }[];
                        vendors?: {
                            confirmation_kind: string | null;
                            count: number;
                            provider: string;
                            state: string | null;
                        }[];
                        /** @enum {string} */
                        version: "organization-deletion-receipt-v1" | "scoped-deletion-receipt-v1";
                    };
                };
            };
            /** @description Invalid input */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Key type or scope denied, or erasures are not available in this environment */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description No such erasure or end user in this project */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getEndUsers: {
        parameters: {
            query?: {
                cursor?: string;
                /** @description Exact scalar text; NUL characters are not accepted. */
                email?: ("" | string) & string;
                /** @description Exact scalar text; NUL characters are not accepted. */
                external_id?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description List of end users */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserListResponse"];
                };
            };
            /** @description Invalid pagination or supported date filters */
            400: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postEndUsers: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EndUserCreateRequest"];
            };
        };
        responses: {
            /** @description End user created; existing repository-row response */
            201: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserWrite"];
                };
            };
            /** @description Validation error */
            400: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Duplicate active external_id, or optional generic idempotency admission refused */
            409: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedEndUserWriteOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getEndUsersById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description End user details */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUser"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    deleteEndUsersById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description End user deactivated; credentials revoked and devices unbound */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    patchEndUsersById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EndUserUpdateRequest"];
            };
        };
        responses: {
            /** @description Updated or unchanged end user; existing repository-row response */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserWrite"];
                };
            };
            /** @description Validation error */
            400: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Optional generic idempotency admission refused */
            409: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedEndUserWriteOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getEndUsersByIdConfig: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Resolved configuration with source metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserConfigGetResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    putEndUsersByIdConfig: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EndUserConfigSetRequest"];
            };
        };
        responses: {
            /** @description Sections updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserConfigSetResponse"];
                };
            };
            /** @description Invalid configuration */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getEndUsersByIdConfigBySection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                section: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Resolved section with value and source metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserConfigGetSectionResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    putEndUsersByIdConfigBySection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                section: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EndUserConfigSetSectionRequest"];
            };
        };
        responses: {
            /** @description Section updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserConfigSetSectionResponse"];
                };
            };
            /** @description Invalid configuration */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteEndUsersByIdConfigBySection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                section: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Override deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getEndUsersByIdTerms: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Current terms and own receipts */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserTermsGetResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postEndUsersByIdTermsAcceptances: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["EndUserTermsRecordAcceptanceRequest"];
            };
        };
        responses: {
            /** @description Original acceptance receipt */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserTermsRecordAcceptanceResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale version or content hash */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getEndUsersByIdTermsDocumentsByVersion: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                version: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Immutable published document */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserTermsGetDocumentResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getEndUsersByIdTermsEvents: {
        parameters: {
            query?: {
                cursor?: string;
                limit?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Own event page */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserTermsListEventsResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postEndUsersByIdTermsNotices: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["EndUserTermsRecordNoticeRequest"];
            };
        };
        responses: {
            /** @description Original presentation receipt */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserTermsRecordNoticeResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Stale version or content hash */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postEndUsersByIdUserToken: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description End user credential issued */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndUserCreateUserTokenResponse"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteEndUsersByIdUserToken: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description End user credential revoked */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getFirmwareReleases: {
        parameters: {
            query?: {
                device_id?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Published firmware releases */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["FirmwareRelease"][];
                    };
                };
            };
            /** @description The device named in device_id does not exist in this project */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getFirmwareReleasesById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Firmware release */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FirmwareRelease"];
                };
            };
            /** @description No published release with this id in your organization. A draft answers the same way. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getFirmwareReleasesByIdDownloadUrl: {
        parameters: {
            query?: {
                type?: "bin" | "ufw";
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Presigned download URL */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** Format: uri */
                        download_url: string;
                        /**
                         * Format: date-time
                         * @description When the presigned URL stops working. Do not cache it past this.
                         */
                        expires_at: string;
                        file_size_bytes: number;
                        sha256: string;
                        /** @description Exact target firmware version. Supply it to the App SDK for post-reboot readback. */
                        version: string;
                    };
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getIntegrations: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Provider metadata; never returns raw credentials */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["Integration"][];
                    };
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postIntegrations: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    api_key: string;
                    provider_name: string;
                    /** @enum {string} */
                    provider_type: "asr" | "llm";
                };
            };
        };
        responses: {
            /** @description Integration stored; exact provider-route approval remains separate */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Integration"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteIntegrationsById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    patchIntegrationsById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    api_key?: string;
                    is_enabled?: boolean;
                };
            };
        };
        responses: {
            /** @description Provider integration updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Integration"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getIntegrationsByProviderTypeByProviderName: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                providerName: string;
                providerType: "asr" | "llm";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Provider metadata */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Integration"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteIntegrationsByProviderTypeByProviderName: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                providerName: string;
                providerType: "asr" | "llm";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postIntegrationsByProviderTypeByProviderNameTest: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                providerName: string;
                providerType: "asr" | "llm";
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    api_key?: string;
                };
            };
        };
        responses: {
            /** @description Basic provider test result; HTTP 200 alone does not establish success */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        message: string;
                        success: boolean;
                    };
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Provider credential-test route is not approved for the project */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getRecordings: {
        parameters: {
            query?: {
                cursor?: string;
                /** @description Exact scalar text; NUL characters are not accepted. */
                device_id?: string;
                /** @description RFC 3339 creation-time bound with zero to six fractional digits and Z or a numeric offset no greater than 15:59; date-only values are not accepted. Exclusive created_at bound; must be after start_date when both are supplied. */
                end_date?: string;
                /** @description Exact scalar text; NUL characters are not accepted. */
                end_user_id?: string;
                limit?: number;
                /** @description RFC 3339 creation-time bound with zero to six fractional digits and Z or a numeric offset no greater than 15:59; date-only values are not accepted. Inclusive created_at bound; must be before end_date when both are supplied. */
                start_date?: string;
                status?: "pending" | "streaming" | "uploaded" | "processing" | "completed" | "failed" | "integrity_failure";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description List of recordings with current processing statuses and total matching count */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingListResponse"];
                };
            };
            /** @description Invalid pagination or supported date filters */
            400: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postRecordings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingCreateRequest"];
            };
        };
        responses: {
            /** @description Recording created or original capture reconciled */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Recording"];
                };
            };
            /** @description Validation error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Capture ownership, identity or upload format conflicts */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description Prior streaming object cleanup is pending; retry the same capture identity */
            425: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getRecordingsById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Recording details with an explicit nullable audio URL */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingDetail"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description processing_input_not_ready: legacy audio access is prohibited by the recording input policy */
            409: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    deleteRecordingsById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Database deletion committed; storage cleanup queued */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postRecordingsByIdChunksByChunkNumberUploadUrl: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                chunk_number: number;
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingGetChunkUploadUrlRequest"];
            };
        };
        responses: {
            /** @description Pre-signed chunk upload URL */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingGetChunkUploadUrlResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The device recording requires Encrypted Upload v2; legacy upload is rejected */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2RequiredError"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getRecordingsByIdDownloadUrl: {
        parameters: {
            query?: {
                format?: "wav" | "mp3" | "opus" | "m4a" | "flac";
                use_enhanced?: boolean;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Pre-signed download URL; issuance alone is not object-existence proof */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingGetDownloadUrlResponse"];
                };
            };
            /** @description Recording is not downloadable in its current state or the query is invalid */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description processing_input_not_ready: no raw, enhanced or converted fallback is allowed */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postRecordingsByIdEncryptedUploadV2Sessions: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingEncryptedUploadCreateRequest"];
            };
        };
        responses: {
            /** @description Signed authorization and the staging target for the selected transfer mode */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingEncryptedUploadCreateResponse"];
                };
            };
            /** @description Validation error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2ValidationError"];
                };
            };
            /** @description Actor is not authorized for the recording and device */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unsupported capability, identity conflict, or active-session conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2CreateConflictError"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description V2 authority is unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2UnavailableError"];
                };
            };
        };
    };
    getRecordingsByIdEncryptedUploadV2SessionsBySessionId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Durable encrypted upload status */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2SessionStatus"];
                };
            };
            /** @description Actor is not authorized for this session */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description Published receipt is unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2UnavailableError"];
                };
            };
        };
    };
    deleteRecordingsByIdEncryptedUploadV2SessionsBySessionId: {
        parameters: {
            query?: never;
            header?: {
                /** @description Current resumable writer epoch. Defaults to 1. Use the epoch returned by handoff. */
                "X-Bota-Writer-Epoch"?: string;
            };
            path: {
                id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingEncryptedUploadCancelRequest"];
            };
        };
        responses: {
            /** @description Session cancelled or already cancelled */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2ValidationError"];
                };
            };
            /** @description Actor is not authorized for this session */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session can no longer be cancelled */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2CancellationConflictError"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postRecordingsByIdEncryptedUploadV2SessionsBySessionIdManifest: {
        parameters: {
            query?: never;
            header?: {
                /** @description Current resumable writer epoch. Defaults to 1. Use the epoch returned by handoff. */
                "X-Bota-Writer-Epoch"?: string;
            };
            path: {
                id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingEncryptedUploadSubmitManifestRequest"];
            };
        };
        responses: {
            /** @description Idempotent replay after publication */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2ManifestResult"];
                };
            };
            /** @description Manifest accepted for processing */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2ManifestResult"];
                };
            };
            /** @description Validation or manifest error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2InvalidManifestError"];
                };
            };
            /** @description Actor is not authorized for this session */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session/manifest conflict or staged object missing */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2ManifestConflictError"];
                };
            };
            /** @description Session expired */
            410: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2ExpiredError"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description V2 verification is unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2UnavailableError"];
                };
            };
        };
    };
    getRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkers: {
        parameters: {
            query: {
                after_sequence?: number | null;
                limit?: number;
                owner_revision: number;
                revision: string;
            };
            header?: never;
            path: {
                id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Fixed-revision markers */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingEncryptedUploadListMarkersResponse"];
                };
            };
            /** @description Invalid or unauthenticated marker document */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Current device binding or credential is not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Owner, revision or immutable submission conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description Accepted audio manifest or complete metadata set is missing */
            425: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Publication or signing unavailable; retain local data */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkersAuthorization: {
        parameters: {
            query: {
                owner_revision: number;
            };
            header?: never;
            path: {
                id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Exact marker admission */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingEncryptedUploadGetMarkerAuthorizationResponse"];
                };
            };
            /** @description Invalid or unauthenticated marker document */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Current device binding or credential is not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Owner, revision or immutable submission conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description Accepted audio manifest or complete metadata set is missing */
            425: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Publication or signing unavailable; retain local data */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkersAuthorization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingEncryptedUploadAuthorizeMarkersRequest"];
            };
        };
        responses: {
            /** @description Durable marker admission */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingEncryptedUploadAuthorizeMarkersResponse"];
                };
            };
            /** @description Invalid or unauthenticated marker document */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Current device binding or credential is not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Owner, revision or immutable submission conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description Accepted audio manifest or complete metadata set is missing */
            425: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Publication or signing unavailable; retain local data */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postRecordingsByIdEncryptedUploadV2SessionsBySessionIdMarkersBatch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingEncryptedUploadSubmitMarkersRequest"];
            };
        };
        responses: {
            /** @description Logical completion recovered */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingEncryptedUploadSubmitMarkersResponse"];
                };
            };
            /** @description Metadata verified; audio publication pending */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingEncryptedUploadSubmitMarkersAcceptedResponse"];
                };
            };
            /** @description Invalid or unauthenticated marker document */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Current device binding or credential is not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Owner, revision or immutable submission conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description Accepted audio manifest or complete metadata set is missing */
            425: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Publication or signing unavailable; retain local data */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postRecordingsByIdEncryptedUploadV2SessionsBySessionIdRecover: {
        parameters: {
            query?: never;
            header?: {
                /** @description Current resumable writer epoch. Defaults to 1. Use the epoch returned by handoff. */
                "X-Bota-Writer-Epoch"?: string;
            };
            path: {
                id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingEncryptedUploadRecoverRequest"];
            };
        };
        responses: {
            /** @description Durable successor identity */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingEncryptedUploadRecoverResponse"];
                };
            };
            /** @description Validation error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2ValidationError"];
                };
            };
            /** @description Actor is not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Unsupported capability, ineligible session, identity conflict, or revision exhaustion */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description V2 authority is unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2UnavailableError"];
                };
            };
        };
    };
    postRecordingsByIdEncryptedUploadV2SessionsBySessionIdStagingUrl: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingEncryptedUploadRenewStagingUrlRequest"];
            };
        };
        responses: {
            /** @description Renewed exact whole-file staging target */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingEncryptedUploadRenewStagingUrlResponse"];
                };
            };
            /** @description Validation error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2ValidationError"];
                };
            };
            /** @description Actor is not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Session, binding, recording, policy or owner changed */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postRecordingsByIdEncryptedUploadV2SessionsBySessionIdUpload: {
        parameters: {
            query?: never;
            header: {
                /** @description Lowercase SHA-256 of the request body. */
                "X-Bota-Chunk-SHA256": string;
                /** @description Offer only. SHA-256 of a fresh 32-byte handoff secret, in lowercase hex. */
                "X-Bota-Handoff-SHA256"?: string;
                /** @description Offer only. Opaque target writer_id from its authenticated session GET. Supply with X-Bota-Handoff-SHA256. */
                "X-Bota-Handoff-To"?: string;
                /** @description Acceptance only. The 32-byte secret, encoded in lowercase hex and supplied separately to the target over an authenticated channel. */
                "X-Bota-Handoff-Token"?: string;
                /** @description Actual channel. The signed grant must cover it. */
                "X-Bota-Upload-Channel": "ble" | "wifi" | "cellular" | "local_wifi";
                /** @description Byte offset in the immutable ciphertext. */
                "X-Bota-Upload-Offset": string;
                /** @description Current resumable writer epoch. Defaults to 1. Use the epoch returned by handoff. */
                "X-Bota-Writer-Epoch"?: string;
            };
            path: {
                id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/octet-stream": string;
            };
        };
        responses: {
            /** @description Accepted ciphertext, exact replay or staged whole ciphertext */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingEncryptedUploadUploadChunkResponse"];
                };
            };
            /** @description Invalid upload headers, chunk length or checksum */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Actor or channel lacks authority for this upload */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Gap with authoritative current_offset, or a content, owner or session conflict without usable progress */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        complete: boolean;
                        /** @description Contiguous staged ciphertext length in bytes. */
                        current_offset: number;
                        /** @enum {string} */
                        result: "offset_mismatch";
                        /**
                         * Format: uuid
                         * @description The existing encrypted session ID.
                         */
                        upload_id: string;
                        writer_epoch: number;
                    } | components["schemas"]["Error"];
                };
            };
            /** @description Chunk exceeds 1 MiB */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Chunk requires uncompressed application/octet-stream */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description Staging storage or signed authority unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postRecordingsByIdFinalize: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingFinalizeRequest"];
            };
        };
        responses: {
            /** @description Upload completed; coordinated clients validate the receipt against the retained source */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingFinalizeResponse"];
                };
            };
            /** @description Coordinated finalization persisted; poll upload-task until FINALIZED, CANCELLED or task.status=FAILED */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingFinalizeAcceptedResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description upload_integrity_failed requires retained-source recovery; otherwise encrypted upload v2 is required or declared chunk ranges are missing */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2RequiredError"] | components["schemas"]["UploadChunksMissingError"] | components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description Stored upload is still being assembled or verified; retry later */
            425: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getRecordingsByIdHighlights: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Visible recording points */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingHighlightListResponse"];
                };
            };
            /** @description Invalid input */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording access or scope denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording, point or image unavailable */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Conflicting revision, unavailable position or unsupported storage */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    putRecordingsByIdHighlightsByHighlightId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                highlightId: string;
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RecordingHighlightSaveRequest"];
            };
        };
        responses: {
            /** @description Saved point */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingHighlight"];
                };
            };
            /** @description Invalid input */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording access or scope denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording, point or image unavailable */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Conflicting revision, unavailable position or unsupported storage */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getRecordingsByIdHighlightsByHighlightIdAttachmentsByAttachmentId: {
        parameters: {
            query?: {
                format?: "base64";
            };
            header?: never;
            path: {
                attachmentId: string;
                highlightId: string;
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Authorized image */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingHighlightGetImageResponse"];
                    "image/jpeg": string;
                    "image/png": string;
                };
            };
            /** @description Invalid input */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording access or scope denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording, point or image unavailable */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Conflicting revision, unavailable position or unsupported storage */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    putRecordingsByIdHighlightsByHighlightIdAttachmentsByAttachmentId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                attachmentId: string;
                highlightId: string;
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RecordingHighlightAttachImageRequest"];
            };
        };
        responses: {
            /** @description Saved image reference */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingHighlightAttachImageResponse"];
                };
            };
            /** @description Invalid input */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording access or scope denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording, point or image unavailable */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Conflicting revision, unavailable position or unsupported storage */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Image too large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteRecordingsByIdHighlightsByHighlightIdAttachmentsByAttachmentId: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                attachmentId: string;
                highlightId: string;
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Image removed */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid input */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording access or scope denied */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recording, point or image unavailable */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Conflicting revision, unavailable position or unsupported storage */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getRecordingsByIdMarkers: {
        parameters: {
            query?: {
                after_sequence?: number | null;
                limit?: number;
                revision?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Authorized marker playback page */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingListMarkersResponse"];
                };
            };
            /** @description Invalid pagination */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Read scope required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Owner, revision or immutable submission conflict */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getRecordingsByIdStreamingStatus: {
        parameters: {
            query?: {
                session_id?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Current scoped metadata status */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingGetStreamingStatusResponse"];
                };
            };
            /** @description Invalid session selection */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Authentication required */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Recordings read scope required */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postRecordingsByIdUploadComplete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingCompleteUploadRequest"];
            };
        };
        responses: {
            /** @description Upload verified; coordinated clients must match upload_receipt to the retained source before deleting it */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingCompleteUploadResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description upload_integrity_failed requires a fresh upload URL and full re-upload; otherwise Encrypted Upload v2 is required or replay evidence conflicts */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description Stored upload is awaiting server-side hash or device OGG/Opus media verification; retry later */
            425: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postRecordingsByIdUploadRelay: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/octet-stream": string;
            };
        };
        responses: {
            /** @description Historical relay upload accepted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingRelayUploadResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The device recording requires Encrypted Upload v2; legacy upload is rejected */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2RequiredError"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postRecordingsByIdUploadUrl: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingGetUploadUrlRequest"];
            };
        };
        responses: {
            /** @description Pre-signed upload URL */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingGetUploadUrlResponse"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The device recording requires Encrypted Upload v2; legacy upload is rejected */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncryptedUploadV2RequiredError"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postRecordingsSearch: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RecordingSearchRequest"];
            };
        };
        responses: {
            /** @description Search results */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecordingSearchResponse"];
                };
            };
            /** @description Validation error or missing end_user_id */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The idempotency key conflicts with another request, or the exact provider route is not approved or its pinned credential is unavailable */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["ProviderPolicyError"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getSummaries: {
        parameters: {
            query?: {
                cursor?: string;
                /** @description RFC 3339 creation-time bound with zero to six fractional digits and Z or a numeric offset no greater than 15:59; date-only values are not accepted. Exclusive created_at bound; must be after start_date when both are supplied. */
                end_date?: string;
                limit?: number;
                /** @description RFC 3339 creation-time bound with zero to six fractional digits and Z or a numeric offset no greater than 15:59; date-only values are not accepted. Inclusive created_at bound; must be before end_date when both are supplied. */
                start_date?: string;
                /** @description Exact scalar text; NUL characters are not accepted. */
                transcription_id?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description List of summaries */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SummaryListResponse"];
                };
            };
            /** @description Invalid pagination or supported date filters */
            400: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postSummaries: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["SummaryCreateRequest"];
            };
        };
        responses: {
            /** @description Summary job created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Summary"];
                };
            };
            /** @description Validation error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The idempotency key conflicts with another request, or the exact provider route is not approved or its pinned credential is unavailable */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["ProviderPolicyError"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getSummariesById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Summary details */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Summary"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getSummaryTemplates: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Accessible templates */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data: components["schemas"]["SummaryTemplate"][];
                    };
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    postSummaryTemplates: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    description?: string;
                    display_name: string;
                    name: string;
                    output_schema?: {
                        [key: string]: unknown;
                    };
                    system_prompt: string;
                    user_prompt_template: string;
                };
            };
        };
        responses: {
            /** @description Organization template created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SummaryTemplate"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Template name already exists */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getSummaryTemplatesById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Accessible template */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SummaryTemplate"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    deleteSummaryTemplatesById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deleted */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    patchSummaryTemplatesById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    description?: string;
                    display_name?: string;
                    name?: string;
                    output_schema?: {
                        [key: string]: unknown;
                    };
                    system_prompt?: string;
                    user_prompt_template?: string;
                };
            };
        };
        responses: {
            /** @description Organization template updated */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SummaryTemplate"];
                };
            };
            /** @description Invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not authorized */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Template name already exists */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
        };
    };
    getTranscriptions: {
        parameters: {
            query?: {
                cursor?: string;
                /** @description RFC 3339 creation-time bound with zero to six fractional digits and Z or a numeric offset no greater than 15:59; date-only values are not accepted. Exclusive created_at bound; must be after start_date when both are supplied. */
                end_date?: string;
                limit?: number;
                /** @description Exact scalar text; NUL characters are not accepted. */
                recording_id?: string;
                /** @description RFC 3339 creation-time bound with zero to six fractional digits and Z or a numeric offset no greater than 15:59; date-only values are not accepted. Inclusive created_at bound; must be before end_date when both are supplied. */
                start_date?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description List of transcriptions */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TranscriptionListResponse"];
                };
            };
            /** @description Invalid pagination or supported date filters */
            400: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    postTranscriptions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["TranscriptionCreateRequest"];
            };
        };
        responses: {
            /** @description Transcription job created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Transcription"];
                };
            };
            /** @description Validation error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description The idempotency key conflicts with another request, or the exact provider route is not approved or its pinned credential is unavailable */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["ProviderPolicyError"];
                };
            };
            423: components["responses"]["OrganizationAccessQuarantined"];
            /** @description upload_verification_pending: finish recording completion reconciliation before requesting transcription */
            425: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
    getTranscriptionsById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Transcription details */
            200: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Transcription"];
                };
            };
            /** @description Missing, invalid, expired or revoked credential */
            401: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Credential type, restricted-key scope or exact-owner admission denied */
            403: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            /** @description Not found */
            404: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
            423: components["responses"]["AuthenticatedReadOrganizationAccessQuarantined"];
            /** @description Standard limiter, failed-authentication block or conditional billing-tier limit exceeded; envelopes differ by source */
            429: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Delay in seconds set only by the standard limiter when it rejects a request. Failed-authentication blocks and billing-tier 429 responses omit this header. */
                    "Retry-After"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"] | components["schemas"]["BillingRateLimitError"];
                };
            };
            /** @description Unexpected server or dependency failure */
            500: {
                headers: {
                    /** @description Standard limiter request quota when evaluated. */
                    "RateLimit-Limit"?: string;
                    /** @description Standard limiter policy when evaluated, currently draft-6 quota/window syntax. This header does not establish billing-tier admission. */
                    "RateLimit-Policy"?: string;
                    /** @description Remaining requests in the standard limiter window when evaluated. */
                    "RateLimit-Remaining"?: string;
                    /** @description Seconds remaining until the standard limiter window resets, not an epoch timestamp. */
                    "RateLimit-Reset"?: string;
                    /** @description Billing-tier request quota only when billing initializes, a limited tier resolves and its check succeeds; omitted for unlimited tiers, disabled billing or check failures. */
                    "X-RateLimit-Limit"?: string;
                    /** @description Remaining billing-tier requests when that limited-tier check succeeds. */
                    "X-RateLimit-Remaining"?: string;
                    /** @description Billing-tier window reset as Unix epoch seconds, unlike the relative RateLimit-Reset header; present only after a limited-tier check succeeds. */
                    "X-RateLimit-Reset"?: string;
                    /** @description Resolved billing tier when a limited-tier check succeeds. Unknown tier names can be returned; no closed tier enum is guaranteed. */
                    "X-RateLimit-Tier"?: string;
                    /** @description Opaque request correlation ID when request-ID middleware runs. Caller-supplied values are accepted; no generated-ID format is guaranteed. */
                    "X-Request-Id"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Error"];
                };
            };
        };
    };
}

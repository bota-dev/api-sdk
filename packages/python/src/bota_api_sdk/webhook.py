"""Signature check for the webhook requests that Bota sends to a customer server."""

from __future__ import annotations

from collections.abc import Iterable
import hashlib
import hmac
import re
import time
from typing import Protocol

_TOLERANCE_SECONDS = 300
# The second header is present for the 24 hours in which the secret is being changed.
_SIGNATURE_HEADERS = ("x-bota-signature", "x-bota-signature-next")


class WebhookHeaders(Protocol):
    """Headers of a webhook request: a dict, or the headers object of a web framework."""

    def items(self) -> Iterable[tuple[str, str]]: ...


def _header(headers: WebhookHeaders, name: str) -> str | None:
    values = [value for key, value in headers.items() if key.lower() == name]
    return values[0] if len(values) == 1 else None


def verify_webhook_signature(*, body: bytes | str, headers: WebhookHeaders, secret: str) -> bool:
    """Tell whether a webhook request was signed by Bota with this secret in the last five minutes.

    ``body`` is the request body exactly as received, before JSON parsing, and ``secret`` is the
    signing secret of the webhook endpoint, with its ``whsec_`` prefix. Answer 401 when the result
    is False. Raises TypeError when the body is already parsed or the secret is missing.
    """
    if not isinstance(body, (bytes, str)):
        raise TypeError("body must be the raw request body, not parsed JSON.")
    if not isinstance(secret, str) or not secret:
        raise TypeError("secret must be the signing secret of the webhook endpoint.")
    timestamp = _header(headers, "x-bota-timestamp")
    if timestamp is None or not re.fullmatch(r"[0-9]{1,12}", timestamp):
        return False
    if abs(int(time.time()) - int(timestamp)) > _TOLERANCE_SECONDS:
        return False
    raw = body.encode() if isinstance(body, str) else body
    expected = hmac.new(secret.encode(), timestamp.encode() + b"." + raw, hashlib.sha256).hexdigest()
    for name in _SIGNATURE_HEADERS:
        match = re.fullmatch(r"v1=([0-9a-fA-F]{64})", _header(headers, name) or "")
        if match and hmac.compare_digest(match[1].lower(), expected):
            return True
    return False

"""Run the shared webhook signature cases against the Python helper."""
from __future__ import annotations

import json
from pathlib import Path
import sys
import unittest
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from bota_api_sdk import verify_webhook_signature

# The shared cases: the same file is run by every client.
SHARED = json.loads((ROOT.parents[1] / "contract" / "webhook-cases.json").read_bytes())
FIRST = SHARED["cases"][0]


class RepeatedHeaders:
    def items(self):
        return [*FIRST["headers"].items(), ("x-bota-signature", FIRST["headers"]["X-Bota-Signature"])]


class WebhookSignatureTest(unittest.TestCase):
    def setUp(self):
        clock = mock.patch("bota_api_sdk.webhook.time.time", return_value=SHARED["now"] + 0.999)
        clock.start()
        self.addCleanup(clock.stop)

    def test_shared_webhook_cases(self):
        for case in SHARED["cases"]:
            for body in (case["body"], case["body"].encode()):
                with self.subTest(case["name"], body=type(body).__name__):
                    self.assertIs(verify_webhook_signature(
                        body=body, headers=case["headers"], secret=case["secret"]), case["valid"])

    def test_a_repeated_header_is_refused(self):
        self.assertFalse(verify_webhook_signature(body=FIRST["body"], headers=RepeatedHeaders(), secret=FIRST["secret"]))

    def test_a_parsed_body_and_a_missing_secret_are_mistakes_in_the_receiver(self):
        for body in (json.loads(FIRST["body"]), None):
            with self.assertRaises(TypeError):
                verify_webhook_signature(body=body, headers=FIRST["headers"], secret=FIRST["secret"])
        for secret in ("", None):
            with self.assertRaises(TypeError):
                verify_webhook_signature(body=FIRST["body"], headers=FIRST["headers"], secret=secret)


if __name__ == "__main__":
    unittest.main()

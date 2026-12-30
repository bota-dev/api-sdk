"""Grouped methods: every supported customer operation over the one maintained runtime."""
from __future__ import annotations

import asyncio
import copy
from functools import reduce
import importlib.util
import inspect
import json
import math
from pathlib import Path
import re
import sys
from types import MappingProxyType
import unittest
from typing import get_type_hints
from urllib.parse import parse_qsl, quote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from bota_api_sdk import BotaApiClient, BotaApiError, BotaMutationCancelledError, BotaMutationError  # noqa: E402
from bota_api_sdk import runtime as rt  # noqa: E402
from bota_api_sdk.generated.api import models as api_models  # noqa: E402
from bota_api_sdk.generated.api.operations import API_OPERATIONS  # noqa: E402

SPEC = importlib.util.spec_from_file_location("api_generation", ROOT / "tools" / "generate_api.py")
assert SPEC is not None and SPEC.loader is not None
generation = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(generation)

TABLE = json.loads((ROOT.parents[1] / "contract" / "operations.json").read_bytes())
SUPPORTED = TABLE["supported"]
# The shared cases: the same file is run by every client.
CASES = json.loads((ROOT.parents[1] / "contract" / "cases.json").read_bytes())
GENERATED = ROOT / "src" / "bota_api_sdk" / "generated"
KEY = "synthetic_grouped_client_key"
ANSWER = {"id": "opaque", "exact": "9223372036854775807", "nullable": None, "extra": {"retained": True}}
CANDIDATES = ["opaque/?#value*~", "2026-01-02T03:04:05Z", "12", "01234567-89ab-cdef-0123-456789abcdef", 1, 1.5, True]


def matches(schema, value):
    """An independent reading of the bounded parameter subset, used only to choose sample values."""
    kinds = schema.get("type")
    kinds = kinds if isinstance(kinds, list) or kinds is None else [kinds]
    kind = {"boolean"} if isinstance(value, bool) else {"string"} if isinstance(value, str) else \
        {"integer", "number"} if float(value).is_integer() else {"number"}
    if kinds is not None and not kind.intersection(kinds):
        return False
    if "enum" in schema and not any(type(item) is type(value) and item == value for item in schema["enum"]):
        return False
    if isinstance(value, str) and (len(value) < schema.get("minLength", 0) or len(value) > schema.get("maxLength", math.inf)
                                   or "pattern" in schema and not re.search(schema["pattern"], value)):
        return False
    if "number" in kind and (value < schema.get("minimum", -math.inf) or value > schema.get("maximum", math.inf)):
        return False
    return all(matches(part, value) for part in schema.get("allOf", [])) and (
        "anyOf" not in schema or any(matches(part, value) for part in schema["anyOf"]))


def sample(schema):
    for value in [*schema.get("enum", []), *CANDIDATES]:
        if matches(schema, value):
            return value
    raise AssertionError(f"no sample for {schema}")


def supplied(entry, everything=True):
    result = {}
    for parameter in entry["parameters"]:
        if everything or parameter["required"]:
            result.setdefault(parameter["in"], {})[parameter["name"]] = sample(parameter["schema"])
    if entry["body"] == "required" or everything and entry["body"] == "optional":
        result["body"] = {"synthetic": ["body", 1, None], "nested": {"kept": True}}
    return result


def text(value):
    return {True: "true", False: "false"}[value] if isinstance(value, bool) else str(value)


def method(client, entry):
    return reduce(getattr, [*entry["group"].split("."), entry["name"]], client)


def pager(client, entry):
    return getattr(reduce(getattr, entry["group"].split("."), client), entry["name"] + "_pages")


async def drain(pages):
    return [page async for page in pages]


def find(operation_id):
    return next(entry for entry in SUPPORTED if entry["operationId"] == operation_id)


def first_status(entry):
    return int(next(iter(entry["success"])))


async def chunks(value):
    yield value


def reply(status, body=ANSWER, content_type="application/json"):
    if body is None:
        return rt.Response(status, {}, None)
    raw = body if isinstance(body, bytes) else json.dumps(body).encode()
    return rt.Response(status, {"content-type": content_type, "x-request-id": "req_grouped"}, chunks(raw))


def success(entry, status=None):
    status = first_status(entry) if status is None else status
    return reply(status, None if entry["success"][str(status)] == "empty" else ANSWER)


def unavailable():
    return reply(503, {"error": {"code": "provider_unavailable", "message": KEY}})


class Transport:
    def __init__(self, handler):
        self.handler, self.calls = handler, []

    async def send(self, request):
        self.calls.append(request)
        return self.handler(request)


def client_for(handler, **options):
    transport = Transport(handler)
    return BotaApiClient({"credentials": KEY, "transport": transport, **options}), transport


def refused(_):
    raise AssertionError("unexpected transport")


class GroupedMethodTests(unittest.IsolatedAsyncioTestCase):
    async def assert_fails(self, awaitable, kind, outcome=None, status=None, kinds=BotaApiError):
        with self.assertRaises(kinds) as caught:
            await awaitable
        error = caught.exception
        self.assertEqual(error.kind, kind)
        self.assertEqual(isinstance(error, BotaMutationError), outcome is not None)
        if outcome is not None:
            self.assertEqual(error.request_outcome, outcome)
        if status is not None:
            self.assertEqual(error.status, status)
        self.assertIsNone(error.__cause__)
        return error

    async def test_packaged_table_is_the_contract_table_and_every_operation_has_one_method(self):
        generation.generate(check=True)
        fields = ("method", "path", "parameters", "body", "success", "retry", "pagination")
        self.assertEqual(API_OPERATIONS, {entry["operationId"]: {name: entry[name] for name in fields if name in entry} for entry in SUPPORTED})
        self.assertEqual((len(SUPPORTED), len(TABLE["unsupported"])), (121, 11))
        provenance = json.loads((GENERATED / "api" / "provenance.json").read_bytes())
        self.assertEqual((provenance["operationCount"], provenance["unsupportedOperationCount"]), (121, 11))
        self.assertEqual(provenance["inputs"]["customer-openapi.json"], TABLE["descriptionSha256"])
        for name, value in provenance["inputs"].items():
            self.assertEqual(generation.digest((generation.CONTRACT / name).read_bytes()), value)
        for name, value in provenance["outputs"].items():
            self.assertEqual(generation.digest((GENERATED / "api" / name).read_bytes()), value)
        packaged = json.loads((GENERATED / "api" / "methods.json").read_bytes())
        self.assertEqual([(item["group"], item["name"], item["operation_id"]) for item in packaged["methods"]],
                         [(entry["group"], entry["name"], entry["operationId"]) for entry in SUPPORTED])
        self.assertEqual(len({(entry["group"], entry["name"]) for entry in SUPPORTED}), 121)
        client, transport = client_for(refused)
        async with client:
            first_beta = [item["name"] for item in json.loads((GENERATED / "methods.json").read_bytes())]
            self.assertEqual(len(first_beta), 11)
            for group in packaged["groups"]:
                self.assertNotIn(group, [*first_beta, *vars(rt.ReadRuntime)])
                self.assertTrue(type(getattr(client, group)).__name__.endswith("Api"))
            for entry in SUPPORTED:
                self.assertTrue(inspect.iscoroutinefunction(method(client, entry)), entry["operationId"])
            for entry in TABLE["unsupported"]:
                owner = reduce(lambda value, part: getattr(value, part, None), entry["group"].split("."), client)
                self.assertFalse(hasattr(owner, entry["name"]), entry["operationId"])
                await self.assert_fails(client.call(entry["operationId"], {}), "invalid_input")
            for name in ("__class__", "missing", "", 7, None, ("getEndUsers",)):
                await self.assert_fails(client.call(name), "invalid_input")
        self.assertEqual(transport.calls, [])

    async def test_each_method_sends_its_exact_operation_once_with_json_only_where_a_body_is_given(self):
        current = {}
        client, transport = client_for(lambda _: success(current["entry"]), base_url="https://custom.example/api/v1", max_retries=2)
        async with client:
            for entry in SUPPORTED:
                for everything in (True, False):
                    given = supplied(entry, everything)
                    transport.calls.clear()
                    current["entry"] = entry
                    result = await (method(client, entry)(given) if given else method(client, entry)())
                    self.assertEqual(len(transport.calls), 1, entry["operationId"])
                    sent = transport.calls[0]
                    route = entry["path"]
                    for name, value in given.get("path", {}).items():
                        route = route.replace("{" + name + "}", quote(text(value), safe="~!*'()"))
                    parts = urlsplit(sent.url)
                    self.assertEqual((parts.scheme, parts.netloc, parts.path), ("https", "custom.example", "/api/v1" + route), entry["operationId"])
                    self.assertEqual(dict(parse_qsl(parts.query, keep_blank_values=True, strict_parsing=bool(parts.query))),
                                     {name: text(value) for name, value in given.get("query", {}).items()})
                    self.assertEqual(sent.method, entry["method"])
                    self.assertEqual(set(sent.headers), {"Accept", "Authorization"} | ({"Content-Type"} if "body" in given else set()))
                    self.assertEqual(sent.headers["Authorization"], "Bearer " + KEY)
                    self.assertEqual(sent.body, json.dumps(given["body"], separators=(",", ":")).encode() if "body" in given else None)
                    status = first_status(entry)
                    self.assertEqual(result.status, status)
                    if entry["success"][str(status)] == "empty":
                        self.assertIsNone(result.data)
                    else:
                        self.assertEqual(result.data, ANSWER)
                        self.assertEqual(result.headers["x-request-id"], "req_grouped")

    async def test_only_the_eleven_certified_reads_are_retried_and_every_other_operation_gets_one_attempt(self):
        retried = [entry for entry in SUPPORTED if entry["retry"]]
        self.assertEqual(len(retried), 11)
        self.assertTrue(all(entry["method"] == "GET" for entry in retried))

        async def certified(entry):
            one, transport = client_for(lambda _: unavailable())
            async with one:
                await self.assert_fails(method(one, entry)(supplied(entry), {"max_retries": 1}), "http", status=503)
                self.assertEqual(len(transport.calls), 2, entry["operationId"])
                await self.assert_fails(method(one, entry)(supplied(entry), {"max_retries": 0}), "http", status=503)
                self.assertEqual(len(transport.calls), 3, entry["operationId"])

        await asyncio.gather(*(certified(entry) for entry in retried))
        client, transport = client_for(lambda _: unavailable(), max_retries=1)
        async with client:
            for entry in SUPPORTED:
                if entry["retry"]:
                    continue
                transport.calls.clear()
                outcome = None if entry["method"] == "GET" else "unknown"
                error = await self.assert_fails(method(client, entry)(supplied(entry)), "http", outcome, 503)
                self.assertEqual(error.body["error"]["message"], "[REDACTED]")
                self.assertNotIn(KEY, repr(error) + repr(error.body) + repr(dict(error.headers)))
                await self.assert_fails(method(client, entry)(supplied(entry), {"max_retries": 1}), "invalid_input",
                                        None if outcome is None else "not_submitted")
                self.assertEqual(len(transport.calls), 1, entry["operationId"])
                accepted, _ = client_for(lambda _, entry=entry: success(entry))
                async with accepted:
                    self.assertEqual((await method(accepted, entry)(supplied(entry), {"max_retries": 0})).status, first_status(entry))

    async def test_a_write_that_was_sent_keeps_an_unknown_outcome_and_one_that_was_not_sent_says_so(self):
        def lose(_):
            raise RuntimeError("synthetic lost response")

        lost, transport = client_for(lose, max_retries=2)
        cancelled = asyncio.Event()
        cancelled.set()
        async with lost:
            await self.assert_fails(lost.end_users.delete({"path": {"id": "eu_opaque"}}), "transport", "unknown")
            await self.assert_fails(lost.recordings.create({"body": {}}), "transport", "unknown")
            self.assertEqual(len(transport.calls), 2)
            for attempt in (
                lambda: lost.end_users.update({"path": {"id": "eu_opaque"}}),
                lambda: lost.end_users.delete({"path": {"id": "eu_opaque"}, "body": {}}),
                lambda: lost.end_users.create({"body": []}), lambda: lost.end_users.create({"body": None}),
                lambda: lost.end_users.create({"body": {"big": 2 ** 60}}),
                lambda: lost.end_users.delete({"path": {"id": ".."}}), lambda: lost.end_users.delete({"path": {"id": "eu", "extra": "x"}}),
                lambda: lost.end_users.delete({"path": {"id": "eu_opaque"}, "header": {}}),
                lambda: lost.end_users.delete({"path": {"id": "eu_opaque"}}, {"idempotency_key": "x"}),
                lambda: lost.end_users.delete(MappingProxyType({"path": {"id": "eu_opaque"}})),
                lambda: lost.end_users.delete({"path": MappingProxyType({"id": "eu_opaque"})}),
                lambda: lost.end_users.delete(None), lambda: lost.call("deleteEndUsersById"),
            ):
                await self.assert_fails(attempt(), "invalid_input", "not_submitted")
            await self.assert_fails(lost.end_users.delete({"path": {"id": "eu_opaque"}}, {"cancel_event": cancelled}), "aborted", "not_submitted")
            await self.assert_fails(lost.end_users.list(rt.UNSET, {"cancel_event": cancelled}), "aborted")
            self.assertEqual(len(transport.calls), 2)

        def provider(_):
            raise RuntimeError(KEY)

        credentials = BotaApiClient({"credentials": provider, "transport": Transport(refused)})
        async with credentials:
            await self.assert_fails(credentials.end_users.delete({"path": {"id": "eu_opaque"}}), "credentials", "not_submitted")
        started = asyncio.Event()

        class Pending:
            async def send(self, request):
                started.set()
                await asyncio.Event().wait()

        async with BotaApiClient({"credentials": KEY, "transport": Pending()}) as pending:
            task = asyncio.create_task(pending.devices.commands.create({"path": {"id": "dev_opaque"}, "body": {"type": "start_recording"}}))
            await started.wait()
            task.cancel()
            with self.assertRaises(BotaMutationCancelledError) as stopped:
                await task
            self.assertEqual(stopped.exception.request_outcome, "unknown")
        closed, _ = client_for(refused)
        await closed.aclose()
        await self.assert_fails(closed.end_users.delete({"path": {"id": "eu_opaque"}}), "invalid_input", "not_submitted")
        await self.assert_fails(closed.end_users.list(), "invalid_input")

    async def test_only_declared_success_answers_are_accepted_and_an_empty_one_carries_no_data(self):
        def answering(status, body=ANSWER, content_type="application/json"):
            return client_for(lambda _: reply(status, body, content_type))[0]

        several = [entry for entry in SUPPORTED if len(entry["success"]) > 1]
        self.assertEqual(len(several), 3)
        for entry in several:
            for status in entry["success"]:
                async with answering(int(status)) as client:
                    self.assertEqual((await method(client, entry)(supplied(entry))).status, int(status))
            async with answering(201) as client:
                await self.assert_fails(method(client, entry)(supplied(entry)), "invalid_response", "unknown", 201)
        chosen = {"path": {"id": "eu_opaque"}}
        async with answering(204, None) as client:
            removed = await client.end_users.delete(chosen)
            self.assertEqual((removed.status, removed.data), (204, None))
            await self.assert_fails(client.end_users.get(chosen), "invalid_response", status=204)
        async with answering(200) as client:
            await self.assert_fails(client.end_users.delete(chosen), "invalid_response", "unknown", 200)
        async with answering(201) as client:
            await self.assert_fails(client.end_users.get(chosen), "invalid_response", status=201)
        async with answering(201, b"<html>", "text/html") as client:
            await self.assert_fails(client.end_users.create({"body": {}}), "invalid_response", "unknown")
        async with answering(302, None) as client:
            await self.assert_fails(client.end_users.create({"body": {}}), "redirect", "unknown")

    async def test_path_and_query_values_are_checked_against_the_pinned_parameters_before_anything_is_sent(self):
        client, transport = client_for(lambda _: reply(200))
        async with client:
            await client.recordings.get_chunk_upload_url({"path": {"id": "rec/opaque", "chunk_number": 7}})
            self.assertEqual(transport.calls[-1].url, "https://api.bota.dev/v1/recordings/rec%2Fopaque/chunks/7/upload-url")
            await client.devices.list({"query": {"cursor": "a b*~/+\u00e9"}})
            self.assertEqual(transport.calls[-1].url, "https://api.bota.dev/v1/devices?cursor=a+b*%7E%2F%2B%C3%A9")
            typed = [(entry, parameter) for entry in SUPPORTED for parameter in entry["parameters"]
                     if parameter["schema"].get("type") in ("boolean", "number")]
            self.assertEqual({parameter["schema"]["type"] for _, parameter in typed}, {"boolean", "number"})
            for entry, parameter in typed:
                needed = supplied(entry, False)

                def chosen(value):
                    return {**needed, "query": {**needed.get("query", {}), parameter["name"]: value}}

                numeric = parameter["schema"]["type"] == "number"
                # Numbers are written as JavaScript writes them, so both clients send the same text.
                accepted = {0.25: "0.25", 3.0: "3", 7: "7", 1e-7: "1e-7", 1.5e-5: "0.000015"} if numeric else {False: "false", True: "true"}
                for value, sent in accepted.items():
                    await method(client, entry)(chosen(value))
                    self.assertEqual(dict(parse_qsl(urlsplit(transport.calls[-1].url).query))[parameter["name"]], sent)
                for wrong in ("false", None, [1], {}, math.nan, math.inf, 2 ** 60, 1e300, True if numeric else 0):
                    await self.assert_fails(method(client, entry)(chosen(wrong)), "invalid_input",
                                            None if entry["method"] == "GET" else "not_submitted")
            count = len(transport.calls)
            for wrong in ({"path": {"id": "rec", "chunk_number": 0}}, {"path": {"id": "rec", "chunk_number": 1.5}},
                          {"path": {"id": "rec", "chunk_number": "1"}}, {"path": {"id": "rec", "chunk_number": True}},
                          {"path": {"id": "rec"}}, {"path": {"id": "", "chunk_number": 1}}, {"path": {"id": "\ud800", "chunk_number": 1}},
                          {"path": {"id": "rec", "chunk_number": 1}, "query": {"limit": 1}}, {"path": {"id": "rec", "chunk_number": 1}, "cookie": {}}):
                await self.assert_fails(client.recordings.get_chunk_upload_url(wrong), "invalid_input", "not_submitted")
            for wrong in ({"query": {"limit": 0}}, {"query": {"limit": 101}}, {"query": {"limit": "1"}}, {"query": {"limit": None}},
                          {"query": {"unknown": "x"}}, {"path": {"id": "x"}}, {"body": {}}, "text", [], None):
                await self.assert_fails(client.devices.list(wrong), "invalid_input")
            self.assertEqual(len(transport.calls), count)

    async def test_shared_call_cases_what_each_operation_sends_refuses_and_accepts(self):
        self.assertEqual(CASES["descriptionSha256"], TABLE["descriptionSha256"])
        self.assertEqual({item["operationId"] for item in CASES["calls"]}, {entry["operationId"] for entry in SUPPORTED})

        async def run(index, item):
            label = f"call case {index}: {json.dumps(item)[:300]}"
            answer = item.get("reply", {})
            client, transport = client_for(lambda _: reply(answer["status"], CASES["bodies"][answer["body"]] if "body" in answer else None))
            async with client:
                try:
                    result = await method(client, find(item["operationId"]))(item["input"], item.get("options", rt.UNSET))
                    outcome = {"result": {"status": result.status, "data": result.data}}
                except BotaApiError as error:
                    outcome = {"error": {"kind": error.kind, **({} if error.status is None else {"status": error.status}),
                                         **({"outcome": error.request_outcome} if isinstance(error, BotaMutationError) else {})}}
            self.assertEqual(len(transport.calls), item["sends"], label)
            if "error" in item:
                self.assertEqual(outcome, {"error": item["error"]}, label)
            else:
                data = CASES["bodies"][item["result"]["data"]] if "data" in item["result"] else None
                self.assertEqual(outcome, {"result": {"status": item["result"]["status"], "data": data}}, label)
            if "sent" in item:
                sent = transport.calls[0]
                self.assertEqual((sent.url, sent.method), (item["sent"]["url"], item["sent"]["method"]), label)
                self.assertEqual(None if sent.body is None else json.loads(sent.body), item["sent"].get("body"), label)
                self.assertEqual("Content-Type" in sent.headers, "body" in item["sent"], label)

        # A case that is sent again waits between attempts, so those run side by side.
        for index, item in enumerate(CASES["calls"]):
            if item["sends"] < 2:
                await run(index, item)
        await asyncio.gather(*(run(index, item) for index, item in enumerate(CASES["calls"]) if item["sends"] >= 2))

    async def test_shared_paging_cases_every_page_that_is_sent_and_where_paging_stops(self):
        self.assertEqual({item["operationId"] for item in CASES["pages"]},
                         {entry["operationId"] for entry in SUPPORTED if entry.get("pagination", {}).get("style") == "cursor"})
        for index, item in enumerate(CASES["pages"]):
            label = f"paging case {index}: {json.dumps(item)[:300]}"
            replies = item["replies"]
            client, transport = client_for(lambda _: reply(200, replies[min(len(transport.calls), len(replies)) - 1]))
            yielded, failed = [], None
            async with client:
                try:
                    async for page in pager(client, find(item["operationId"]))(item["input"], item.get("options", rt.UNSET)):
                        yielded.append(page)
                except BotaApiError as error:
                    failed = error.kind
            self.assertEqual(failed, item.get("error"), label)
            self.assertEqual(yielded, replies[:item["yielded"]], label)
            self.assertEqual(len(transport.calls), item["sends"], label)
            if "urls" in item:
                self.assertEqual([sent.url for sent in transport.calls], item["urls"], label)

    async def test_a_list_marked_with_a_cursor_pages_by_its_mark_and_no_other_operation_has_a_paging_method(self):
        paged = [entry for entry in SUPPORTED if entry.get("pagination", {}).get("style") == "cursor"]
        self.assertEqual(len(paged), 8)
        plain, _ = client_for(refused)
        async with plain:
            for entry in SUPPORTED:
                if entry in paged:
                    continue
                owner = reduce(getattr, entry["group"].split("."), plain)
                self.assertFalse(hasattr(owner, entry["name"] + "_pages"), entry["operationId"])
                await self.assert_fails(drain(plain.call_pages(entry["operationId"], supplied(entry, False))), "invalid_input")
            for name in ("postAskSessions", "missing", "__class__", 7, None):
                await self.assert_fails(drain(plain.call_pages(name)), "invalid_input")
        for entry in paged:
            mark = entry["pagination"]
            answers = [{mark["items_field"]: [1, 2], mark["has_more_field"]: True, mark["next_cursor_field"]: "second page/?", "extra": "kept"},
                       {mark["items_field"]: [3], mark["has_more_field"]: True, mark["next_cursor_field"]: "third"},
                       {mark["items_field"]: [], mark["has_more_field"]: False}]
            client, transport = client_for(lambda _: reply(200, answers[len(transport.calls) - 1]))
            needed = supplied(entry, False)
            start = {**needed, "query": {**needed.get("query", {}), mark["limit_param"]: 2}}
            given = copy.deepcopy(start)
            async with client:
                self.assertEqual(await drain(pager(client, entry)(start)), answers, entry["operationId"])
            queries = [dict(parse_qsl(urlsplit(sent.url).query)) for sent in transport.calls]
            self.assertEqual([query.get(mark["cursor_param"]) for query in queries], [None, "second page/?", "third"])
            self.assertTrue(all(query[mark["limit_param"]] == "2" for query in queries))
            self.assertEqual(len({urlsplit(sent.url).path for sent in transport.calls}), 1)
            self.assertEqual({sent.method for sent in transport.calls}, {"GET"})
            self.assertEqual(start, given, "the caller input is left as given")
            # The same retry rule as a single call: only a certified list repeats a failed page.
            failing, sent = client_for(lambda _: unavailable() if len(sent.calls) == 1 else reply(200, answers[2]))
            async with failing:
                if entry["retry"]:
                    self.assertEqual(await drain(pager(failing, entry)(needed)), [answers[2]])
                else:
                    await self.assert_fails(drain(pager(failing, entry)(needed)), "http", status=503)
                    await self.assert_fails(drain(pager(failing, entry)(needed, {"max_retries": 1})), "invalid_input")
            self.assertEqual(len(sent.calls), 2 if entry["retry"] else 1, entry["operationId"])

    async def test_paging_stops_with_a_pagination_error_at_a_bound_or_an_unusable_cursor(self):
        def serving(*answers):
            return client_for(lambda _: reply(200, answers[min(len(transport.calls), len(answers)) - 1]))

        more = {"data": [{"id": "a"}, {"id": "b"}], "has_more": True, "next_cursor": "next"}
        for answers, options, query, yielded, sent in (
            ([{"data": [], "has_more": True}], rt.UNSET, None, 0, 1), ([{"data": [], "has_more": True, "next_cursor": ""}], rt.UNSET, None, 0, 1),
            ([{"data": [], "has_more": True, "next_cursor": 7}], rt.UNSET, None, 0, 1), ([{"data": {}, "has_more": False}], rt.UNSET, None, 0, 1),
            ([{"data": [], "has_more": "no"}], rt.UNSET, None, 0, 1), ([[]], rt.UNSET, None, 0, 1),
            ([more], rt.UNSET, {"cursor": "next"}, 0, 1), ([more, more], rt.UNSET, None, 1, 2),
            ([more], {"max_pages": 1}, None, 1, 1), ([more], {"max_items": 1}, None, 0, 1), ([more], {"max_items": 2}, None, 1, 1),
        ):
            for lists in (lambda api: api.devices, lambda api: api.ask.sessions):
                client, transport = serving(*answers)
                count = 0
                async with client:
                    with self.assertRaises(BotaApiError, msg=str((answers, options, query))) as caught:
                        async for _ in lists(client).list_pages(rt.UNSET if query is None else {"query": query}, options):
                            count += 1
                self.assertEqual((caught.exception.kind, count, len(transport.calls)), ("pagination", yielded, sent))
        client, transport = serving({"data": [], "has_more": False})
        cancelled = asyncio.Event()
        cancelled.set()
        async with client:
            for attempt in (
                lambda: client.devices.list_pages({"query": {"limit": 0}}), lambda: client.devices.list_pages({"body": {}}),
                lambda: client.devices.list_pages(rt.UNSET, {"max_pages": 0}), lambda: client.devices.list_pages(rt.UNSET, {"max_items": 1.5}),
                lambda: client.devices.list_pages(rt.UNSET, {"page_size": 1}), lambda: client.end_users.terms.list_events_pages({}),
                lambda: client.devices.list_pages(MappingProxyType({})), lambda: client.devices.list_pages(None),
            ):
                await self.assert_fails(drain(attempt()), "invalid_input")
            await self.assert_fails(drain(client.ask.sessions.list_pages(rt.UNSET, {"cancel_event": cancelled})), "aborted")
        await self.assert_fails(drain(client.devices.list_pages()), "invalid_input")
        self.assertEqual(transport.calls, [])

    async def test_each_first_beta_name_still_works_and_sends_what_its_grouped_replacement_sends(self):
        client, transport = client_for(lambda request: reply(201 if request.method == "POST" else 200))
        old = json.loads((GENERATED / "methods.json").read_bytes()) + json.loads((GENERATED / "mutations" / "methods.json").read_bytes())
        self.assertEqual(sorted(item["operation_id"] for item in old),
                         sorted([*(entry["operationId"] for entry in SUPPORTED if entry["retry"]), "postEndUsers", "patchEndUsersById"]))
        async with client:
            for item in old:
                entry = find(item["operation_id"])
                given = supplied(entry)
                # A first-beta name keeps its first inputs. Only the grouped method takes a query value that came later.
                for name in ["recording_id"] if item["operation_id"] == "getSummaries" else []:
                    with self.assertRaises(BotaApiError) as refused:
                        await getattr(client, item["name"])({"query": {name: given["query"].pop(name)}})
                    self.assertEqual(refused.exception.kind, "invalid_input")
                before = await (getattr(client, item["name"])(given) if given else getattr(client, item["name"])())
                grouped = await (method(client, entry)(given) if given else method(client, entry)())
                first, second = transport.calls[-2:]
                self.assertEqual((first.url, first.method, first.body, dict(first.headers)),
                                 (second.url, second.method, second.body, dict(second.headers)), item["name"])
                self.assertEqual((before.status, before.data, dict(before.headers)), (grouped.status, grouped.data, dict(grouped.headers)))
        self.assertEqual(len(transport.calls), 26)

    def test_the_renderer_refuses_names_that_are_unsafe_reserved_or_taken(self):
        document, table, _ = generation.load_inputs()
        first = generation.render(document, table)
        self.assertEqual(first, generation.render(document, table))
        for name, value in first.items():
            if name.endswith(".py"):
                compile(value, name, "exec", dont_inherit=True)
        for change in ({"name": "__init__"}, {"name": "_call"}, {"name": "call"}, {"name": "class"}, {"name": "bad-name"},
                       {"name": "x\nattack"}, {"name": "List"}, {"group": "end_users.config.deep"}, {"group": "_private"},
                       {"group": "End"}, {"group": "pages"}, {"operationId": "bad id"}, {"operationId": "getEndUsersById"},
                       {"name": "get"}, {"name": "config"}, {"name": "call_pages"}, {"method": "TRACE"}, {"body": "required"}, {"success": {"200": "text"}},
                       {"success": {}}):
            changed = copy.deepcopy(table)
            next(entry for entry in changed["supported"] if entry["operationId"] == "getEndUsers").update(change)
            with self.assertRaises((ValueError, KeyError), msg=str(change)):
                generation.render(document, changed)
        changed = copy.deepcopy(table)
        next(entry for entry in changed["supported"] if entry["operationId"] == "postEndUsers")["retry"] = True
        with self.assertRaises(ValueError):
            generation.render(document, changed)
        taken = copy.deepcopy(table)
        next(entry for entry in taken["supported"] if entry["operationId"] == "getEndUsersById")["name"] = "list_pages"
        with self.assertRaisesRegex(ValueError, "api_member_collision"):
            generation.render(document, taken)
        for mark in ({"style": "cursor", "items_field": "data"}, {"style": "cursor", "cursor_param": 1, "next_cursor_field": "n", "has_more_field": "m", "items_field": "data"}):
            unmarked = copy.deepcopy(table)
            next(entry for entry in unmarked["supported"] if entry["operationId"] == "getEndUsers")["pagination"] = mark
            with self.assertRaisesRegex(ValueError, "api_cursor_mark"):
                generation.render(document, unmarked)
        described = copy.deepcopy(document)
        described["paths"]["/end-users"]["get"]["summary"] = 'Ends a string """ early.\\\nSecond line'
        self.assertIn(b'"""Ends a string \'\'\' early. Second line. ``GET /end-users``."""', generation.render(described, table)["client.py"])

    def test_a_field_whose_generated_name_is_a_described_type_leaves_that_type_its_name(self):
        document, table, _ = generation.load_inputs()
        hints = {name: get_type_hints(getattr(api_models, name)) for name in ("Usage", "UsagePeriod", "UsagePeriodObject")}
        self.assertIs(hints["Usage"]["period"], api_models.UsagePeriodObject)
        self.assertEqual(set(hints["UsagePeriodObject"]), {"start", "end"})
        self.assertEqual(set(hints["UsagePeriod"]), set(document["components"]["schemas"]["UsagePeriod"]["properties"]))
        taken = copy.deepcopy(document)
        taken["components"]["schemas"]["UsagePeriodObject"] = {"type": "string"}
        with self.assertRaisesRegex(ValueError, "generated_component_collision"):
            generation.render(taken, table)


if __name__ == "__main__":
    unittest.main()

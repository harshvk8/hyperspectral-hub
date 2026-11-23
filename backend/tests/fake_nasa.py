"""
A stand-in for NASA's search service. Its answers are real CMR records saved in tests/fixtures,
so the tests run offline and always see the same scenes.
"""

import json
from pathlib import Path
from typing import Any

import httpx2

FIXTURES = Path(__file__).parent / "fixtures"


def cmr_answer(version: str) -> dict[str, Any]:
    """
    CMR's answer for EMIT surface reflectance, version "001" or "002", near Cuprite, Nevada, in
    March and April 2024, saved on 2026-11-23. Cut down to six scenes: three in both versions,
    and three only in version 001.
    """
    return json.loads((FIXTURES / f"cmr_emitl2arfl_{version}.json").read_text())


class FakeCmr:
    """Answers like NASA's search service, and records the requests it gets."""

    def __init__(self, status_code: int = 200, unreachable: bool = False) -> None:
        self.status_code = status_code
        self.unreachable = unreachable
        self.requests: list[httpx2.Request] = []

    def handle(self, request: httpx2.Request) -> httpx2.Response:
        self.requests.append(request)
        if self.unreachable:
            raise httpx2.ConnectError("No connection", request=request)
        if self.status_code != 200:
            return httpx2.Response(self.status_code, text="Service unavailable")
        return httpx2.Response(200, json=cmr_answer(request.url.params["version"]))

    def client(self) -> httpx2.AsyncClient:
        return httpx2.AsyncClient(transport=httpx2.MockTransport(self.handle))

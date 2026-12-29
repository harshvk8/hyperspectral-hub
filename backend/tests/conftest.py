from collections.abc import AsyncIterator, Callable, Iterator

import httpx2
import pytest
from fastapi.testclient import TestClient

from app.main import app, http_client
from tests.fake_nasa import FakeCmr


@pytest.fixture
def cmr() -> FakeCmr:
    return FakeCmr()


@pytest.fixture
def api_with() -> Iterator[Callable[[FakeCmr], TestClient]]:
    """Makes a test client for the API that sends its requests to NASA to a FakeCmr instead."""

    def make(fake: FakeCmr) -> TestClient:
        async def client() -> AsyncIterator[httpx2.AsyncClient]:
            async with fake.client() as http:
                yield http

        app.dependency_overrides[http_client] = client
        return TestClient(app)

    yield make
    app.dependency_overrides.clear()

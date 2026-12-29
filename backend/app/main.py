"""
The backend's web API.

Run it from the backend folder:
    .venv/bin/uvicorn app.main:app --reload
then open http://localhost:8000/docs to try the search.
"""

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated

import httpx2
from fastapi import Depends, FastAPI, HTTPException, Request

from app.emit import NasaSearchError
from app.models import SearchQuery, SearchResult
from app.search import search_observations

# NASA asks apps that use its search service to name themselves in a Client-Id header.
CLIENT_ID = "emit-search-backend"

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    # One set of connections to NASA for the whole app, closed when the server stops.
    async with httpx2.AsyncClient(headers={"Client-Id": CLIENT_ID}, timeout=20) as client:
        app.state.http = client
        yield


app = FastAPI(title="Hyperspectral Hub API", lifespan=lifespan)


def http_client(request: Request) -> httpx2.AsyncClient:
    return request.app.state.http


@app.post("/api/search")
async def search(
    query: SearchQuery, client: Annotated[httpx2.AsyncClient, Depends(http_client)]
) -> list[SearchResult]:
    """
    Finds hyperspectral scenes around a place, with the website's filters. NASA's EMIT and
    AVIRIS-NG are connected so far, and at most 100 scenes come back: the newest ones, closest
    first.
    """
    try:
        return await search_observations(client, query)
    except NasaSearchError as error:
        logger.warning("%s", error)
        raise HTTPException(
            status_code=502, detail="NASA's search service didn't answer. Try again in a minute."
        ) from error

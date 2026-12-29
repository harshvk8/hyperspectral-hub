"""
Finds the observations that match a query. The website's searchObservations
(frontend/src/services/observations.ts) sends its searches here, through POST /api/search.

NASA's EMIT and AVIRIS-NG are connected so far, so a search for other sensors finds nothing.
"""

import asyncio
from functools import cmp_to_key

import httpx2

from app import aviris_ng, emit
from app.geo import center_of, distance_to_footprint_km
from app.models import Observation, SearchQuery, SearchResult

# The most scenes one search returns: the newest ones. Around a busy place there can be hundreds,
# and a search without a place matches a quarter of a million.
MAX_RESULTS = 100


async def search_observations(client: httpx2.AsyncClient, query: SearchQuery) -> list[SearchResult]:
    searches = []
    if emit_can_match(query):
        searches.append(emit.find_scenes(client, query, MAX_RESULTS))
    if aviris_ng_can_match(query):
        searches.append(aviris_ng.find_scenes(client, query, MAX_RESULTS))

    observations: list[Observation] = []
    for found in await asyncio.gather(*searches):
        observations.extend(found)

    results: list[SearchResult] = []
    for observation in observations:
        distance_km = (
            distance_to_footprint_km(query.location, observation.footprint)
            if query.location
            else None
        )

        # NASA has already filtered by place and dates. Checking again with this backend's own
        # distance maths and whole UTC days means no result shows up as outside the radius or
        # the dates.
        if distance_km is not None and distance_km > query.radius_km:
            continue
        if query.date_from and observation.collected_on < query.date_from:
            continue
        if query.date_to and observation.collected_on > query.date_to:
            continue

        results.append(
            SearchResult(
                **observation.model_dump(),
                center=center_of(observation.footprint),
                distance_km=distance_km,
            )
        )

    results.sort(key=cmp_to_key(closest_then_newest))
    # Each sensor already kept to MAX_RESULTS on its own, but combined they can add up to more.
    return results[:MAX_RESULTS]


def emit_can_match(query: SearchQuery) -> bool:
    """Checks EMIT's fixed properties against the sensor, pixel size and band filters."""
    if query.sensors and "EMIT" not in query.sensors:
        return False
    if query.max_pixel_size_m is not None and emit.PIXEL_SIZE_M > query.max_pixel_size_m:
        return False
    if query.min_bands is not None and emit.BANDS < query.min_bands:
        return False
    return True


def aviris_ng_can_match(query: SearchQuery) -> bool:
    """Checks AVIRIS-NG's fixed properties against the sensor, pixel size and band filters."""
    if query.sensors and "AVIRIS-NG" not in query.sensors:
        return False
    if query.max_pixel_size_m is not None and aviris_ng.PIXEL_SIZE_M > query.max_pixel_size_m:
        return False
    if query.min_bands is not None and aviris_ng.BANDS < query.min_bands:
        return False
    return True


def closest_then_newest(a: SearchResult, b: SearchResult) -> int:
    if a.distance_km is not None and b.distance_km is not None and a.distance_km != b.distance_km:
        return -1 if a.distance_km < b.distance_km else 1
    # Newest first.
    return (a.collected_on < b.collected_on) - (a.collected_on > b.collected_on)

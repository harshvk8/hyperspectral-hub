"""
EMIT scenes from NASA's Common Metadata Repository (CMR), the public catalogue behind Earthdata
Search. Searching it needs no login or token.

EMIT's surface reflectance product (EMITL2ARFL) has two versions in CMR:
- 002 is NASA's improved reprocessing, and it gets the new scenes. NASA is still reprocessing
  older scenes into it, so it doesn't have all of them yet: in December 2026 it had about 94% of
  version 001's scenes from 2022 to 2025, but only about 62% of those from January to August 2026.
- 001 covers August 2022 to August 2026, then stops.
So both are searched, and a scene found in both is kept once, as version 002.

Two more EMIT products are fetched alongside it, for the same scenes: its mineral maps
(EMITL2BMIN) and its methane maps (EMITL2BCH4ENH). Each has its own version numbers, and neither
is generated for every scene (minerals need daylight and bare ground; methane needs its own
retrieval to succeed), so a scene's extra files are whichever of these two products exist for its
exact start time, which both products share with the reflectance granule.
"""

import asyncio
from datetime import UTC, datetime
from typing import Any

import httpx2

from app.geo import center_of
from app.models import Coordinates, DataFile, Observation, Position, SearchQuery

CMR_GRANULES_URL = "https://cmr.earthdata.nasa.gov/search/granules.umm_json"

# Newest version first: a scene in both versions keeps the first one found.
VERSIONS = ("002", "001")
MIN_VERSIONS = ("002", "001")
CH4ENH_VERSIONS = ("003", "002")

# EMIT's instrument properties, the same for every scene.
ARCHIVE = "NASA Earthdata"
PIXEL_SIZE_M = 60
BANDS = 285
WAVELENGTH_NM = (380, 2500)


class NasaSearchError(Exception):
    """NASA's search service failed or did not answer."""


async def find_scenes(
    client: httpx2.AsyncClient, query: SearchQuery, limit: int
) -> list[Observation]:
    """The newest `limit` EMIT scenes that touch the query's circle and dates, newest first."""
    rfl_pages, min_files, ch4_files = await asyncio.gather(
        asyncio.gather(
            *(
                _fetch(client, cmr_params(query, "EMITL2ARFL", version, limit))
                for version in VERSIONS
            )
        ),
        _extra_files(client, query, "EMITL2BMIN", MIN_VERSIONS, limit),
        _extra_files(client, query, "EMITL2BCH4ENH", CH4ENH_VERSIONS, limit),
    )

    scenes: dict[datetime, Observation] = {}
    for items in rfl_pages:
        for item in items:
            scene = to_observation(item)
            if scene:
                start, observation = scene
                # A scene has the same start time in both versions.
                scenes.setdefault(start, observation)

    newest_first = sorted(scenes.items(), key=lambda scene: scene[0], reverse=True)
    results: list[Observation] = []
    for start, observation in newest_first[:limit]:
        extra = min_files.get(start, []) + ch4_files.get(start, [])
        results.append(
            observation.model_copy(update={"files": [*observation.files, *extra]})
            if extra
            else observation
        )
    return results


async def _extra_files(
    client: httpx2.AsyncClient,
    query: SearchQuery,
    short_name: str,
    versions: tuple[str, ...],
    limit: int,
) -> dict[datetime, list[DataFile]]:
    """
    A scene's start time mapped to its files in one more EMIT product (mineral or methane), for
    whichever of the product's versions have it. A scene missing from both is simply left out:
    the product wasn't generated for it.
    """
    pages = await asyncio.gather(
        *(_fetch(client, cmr_params(query, short_name, version, limit)) for version in versions)
    )
    files_by_start: dict[datetime, list[DataFile]] = {}
    for items in pages:
        for item in items:
            try:
                umm = item["umm"]
                start = datetime.fromisoformat(
                    umm["TemporalExtent"]["RangeDateTime"]["BeginningDateTime"]
                )
            except (KeyError, TypeError, ValueError):
                continue
            if start.tzinfo is None:
                start = start.replace(tzinfo=UTC)
            files_by_start.setdefault(start, data_files(umm))
    return files_by_start


def cmr_params(
    query: SearchQuery, short_name: str, version: str, limit: int
) -> dict[str, str | int]:
    """CMR's search parameters for one EMIT product and version, newest scenes first."""
    params: dict[str, str | int] = {
        "short_name": short_name,
        "version": version,
        "provider": "LPCLOUD",
        "sort_key": "-start_date",
        "page_size": limit,
    }
    if query.location:
        # Longitude, latitude and radius in metres. CMR returns the scenes that touch the circle.
        location = query.location
        params["circle"] = f"{location.lon},{location.lat},{round(query.radius_km * 1000)}"
    if query.date_from or query.date_to:
        # Whole days in UTC. Either end can be left open.
        start = f"{query.date_from}T00:00:00Z" if query.date_from else ""
        end = f"{query.date_to}T23:59:59Z" if query.date_to else ""
        params["temporal"] = f"{start},{end}"
    return params


def to_observation(item: dict[str, Any]) -> tuple[datetime, Observation] | None:
    """
    Maps one CMR scene record (UMM-G format) onto the common features, and returns it with the
    scene's start time. Returns None for a record without a start time or an outline.
    """
    try:
        umm = item["umm"]
        scene_id = umm["GranuleUR"]
        start = datetime.fromisoformat(umm["TemporalExtent"]["RangeDateTime"]["BeginningDateTime"])
        geometry = umm["SpatialExtent"]["HorizontalSpatialDomain"]["Geometry"]
        points = geometry["GPolygons"][0]["Boundary"]["Points"]
        footprint: list[Position] = [
            (round(point["Longitude"], 4), round(point["Latitude"], 4)) for point in points
        ]
    except (KeyError, IndexError, TypeError, ValueError):
        return None

    if start.tzinfo is None:
        start = start.replace(tzinfo=UTC)
    if len(footprint) > 1 and footprint[0] == footprint[-1]:
        footprint.pop()  # CMR closes the outline by repeating the first corner; the website doesn't
    if len(footprint) < 3:
        return None

    return start, Observation(
        id=scene_id,
        sensor="EMIT",
        archive=ARCHIVE,
        place=place_name(center_of(footprint)),
        collected_on=start.astimezone(UTC).date(),
        collected_at=start.astimezone(UTC),
        footprint=footprint,
        pixel_size_m=PIXEL_SIZE_M,
        bands=BANDS,
        wavelength_nm=WAVELENGTH_NM,
        cloud_cover_percent=number_between(umm.get("CloudCover"), 0, 100),
        solar_zenith_deg=number_between(attribute(umm, "SOLAR_ZENITH"), 0, 90),
        preview_url=preview_url(umm),
        files=data_files(umm),
        dataset_url=dataset_url(umm),
    )


# What each file holds, by the product code in its name: "EMIT_<level>_<code>_<version>_<time>".
FILE_LABELS = {
    "RFL": "Surface reflectance",
    "RFLUNCERT": "Reflectance uncertainty",
    "MASK": "Cloud and quality masks",
    "MIN": "Mineral identification",
    "MINUNCERT": "Mineral identification uncertainty",
    "CH4ENH": "Methane enhancement",
    "CH4ENHD1": "Methane enhancement (derivative 1)",
    "CH4ENHD2": "Methane enhancement (derivative 2)",
    "CH4SENS": "Methane sensitivity",
    "CH4UNCERT": "Methane enhancement uncertainty",
}


def data_files(umm: dict[str, Any]) -> list[DataFile]:
    """
    The granule's data files, from any of EMIT's products: their https download links, with sizes
    from the record. NASA asks for an Earthdata login when one is opened, so each user logs in
    with their own free account.
    """
    sizes: dict[str, int] = {}
    granule = umm.get("DataGranule")
    archived = granule.get("ArchiveAndDistributionInformation") if isinstance(granule, dict) else None
    for item in archived if isinstance(archived, list) else []:
        if isinstance(item, dict) and isinstance(item.get("SizeInBytes"), int):
            sizes[str(item.get("Name"))] = item["SizeInBytes"]

    files: list[DataFile] = []
    links = umm.get("RelatedUrls")
    for link in links if isinstance(links, list) else []:
        if not isinstance(link, dict) or link.get("Type") != "GET DATA":
            continue
        url = link.get("URL")
        if not isinstance(url, str) or not url.startswith("https://"):
            continue
        name = url.rsplit("/", 1)[-1]
        parts = name.split("_")
        kind = parts[2] if len(parts) > 2 else ""
        files.append(
            DataFile(
                name=name,
                label=FILE_LABELS.get(kind, "Data file"),
                url=url,
                size_bytes=sizes.get(name),
            )
        )
    return files


def dataset_url(umm: dict[str, Any]) -> str | None:
    """The DOI link of the scene's dataset, such as https://doi.org/10.5067/EMIT/EMITL2ARFL.002."""
    doi = attribute(umm, "Identifier_product_doi")
    if isinstance(doi, str) and doi.startswith("10."):
        return f"https://doi.org/{doi}"
    return None


def attribute(umm: dict[str, Any], name: str) -> object:
    """The first value of one of the record's AdditionalAttributes, or None."""
    attributes = umm.get("AdditionalAttributes")
    if not isinstance(attributes, list):
        return None
    for item in attributes:
        if isinstance(item, dict) and item.get("Name") == name:
            values = item.get("Values")
            return values[0] if isinstance(values, list) and values else None
    return None


def number_between(value: object, low: float, high: float) -> float | None:
    """
    A number from a record, or None when it is missing, not a number, or outside [low, high].
    CloudCover comes as a number and SOLAR_ZENITH as text, such as "51.33".
    """
    if isinstance(value, bool) or not isinstance(value, (int, float, str)):
        return None
    try:
        number = float(value)
    except ValueError:
        return None
    return number if low <= number <= high else None


def preview_url(umm: dict[str, Any]) -> str | None:
    """
    The https link to the scene's preview image: a colour PNG that NASA makes from three of the
    reflectance bands, in the sensor's view (not north-up). It needs no login, so the website
    loads it straight from NASA. Returns None when the record has no such link, and the scene is
    still kept.
    """
    links = umm.get("RelatedUrls")
    if not isinstance(links, list):
        return None
    for link in links:
        if not isinstance(link, dict) or link.get("Type") != "GET RELATED VISUALIZATION":
            continue
        url = link.get("URL")
        # Each record also lists the same image at an s3:// address, which a browser can't open.
        if isinstance(url, str) and url.startswith("https://"):
            return url
    return None


def place_name(center: Coordinates) -> str:
    """
    NASA's records have no place names, so a scene's place is its centre, written the way the
    website writes coordinates (formatCoordinates in frontend/src/utils/format.ts).
    """
    latitude = f"{abs(center.lat):.2f}° {'N' if center.lat >= 0 else 'S'}"
    longitude = f"{abs(center.lon):.2f}° {'E' if center.lon >= 0 else 'W'}"
    return f"{latitude}, {longitude}"


async def _fetch(client: httpx2.AsyncClient, params: dict[str, str | int]) -> list[dict[str, Any]]:
    try:
        response = await client.get(CMR_GRANULES_URL, params=params)
        response.raise_for_status()
        return response.json()["items"]
    except (httpx2.HTTPError, ValueError, KeyError) as error:
        raise NasaSearchError(f"NASA CMR search failed: {error!r}") from error

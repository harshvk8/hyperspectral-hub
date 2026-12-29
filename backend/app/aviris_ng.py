"""
AVIRIS-NG scenes from NASA's Common Metadata Repository (CMR), the same public catalogue EMIT is
searched through, but a different NASA archive: ORNL DAAC rather than EMIT's LP DAAC.

This dataset (AVIRIS-NG_L2_Reflectance_2110) registers two CMR granules per flight line: one for
each of its ENVI files, a flat binary (.bin) of the reflectance data and a text header (.hdr) that
a reader needs alongside it. The two share identical metadata and an almost identical GranuleUR,
differing only in that extension, so a scene is assembled by grouping granules whose GranuleUR is
the same once ".bin" or ".hdr" is removed.

AVIRIS-NG's ground pixel size depends on each flight's altitude: NASA's own product guide
(daac.ornl.gov/AVIRIS/guides/AVIRIS-NG_L2_Reflectance.html) shows yearly ranges from about 1 m to
nearly 20 m. A scene's own value is recorded only inside its own .hdr file, which CMR doesn't
expose and this backend doesn't download, so every scene is shown with one typical value instead
(PIXEL_SIZE_M), flagged with pixel_size_approximate.
"""

from datetime import UTC, datetime
from typing import Any

import httpx2

from app.emit import NasaSearchError
from app.geo import center_of, place_name
from app.models import DataFile, Observation, Position, SearchQuery

CMR_GRANULES_URL = "https://cmr.earthdata.nasa.gov/search/granules.umm_json"

SHORT_NAME = "AVIRIS-NG_L2_Reflectance_2110"
VERSION = "1"
PROVIDER = "ORNL_CLOUD"

# AVIRIS-NG's instrument properties, from NASA's product guide (see above).
ARCHIVE = "NASA ORNL DAAC"
BANDS = 425
WAVELENGTH_NM = (380, 2510)
PIXEL_SIZE_M = 4.0  # A typical value, not any one scene's own value: see the module docstring.
PIXEL_SIZE_APPROXIMATE = True

# One DOI for the whole collection: CMR has no per-scene one for this dataset.
DATASET_URL = "https://doi.org/10.3334/ORNLDAAC/2110"


async def find_scenes(
    client: httpx2.AsyncClient, query: SearchQuery, limit: int
) -> list[Observation]:
    """
    The newest `limit` AVIRIS-NG scenes that touch the query's circle and dates, newest first.
    Since each scene is one or two granules, more than `limit` granules are asked for.
    """
    items = await _fetch(client, cmr_params(query, limit * 2))

    scenes: dict[str, tuple[datetime, list[dict[str, Any]]]] = {}
    for item in items:
        parsed = _scene_key_and_start(item)
        if parsed:
            key, start = parsed
            scenes.setdefault(key, (start, []))[1].append(item)

    newest_first = sorted(scenes.values(), key=lambda scene: scene[0], reverse=True)
    observations: list[Observation] = []
    for _, granules in newest_first[:limit]:
        observation = to_observation(granules)
        if observation:
            observations.append(observation)
    return observations


def cmr_params(query: SearchQuery, limit: int) -> dict[str, str | int]:
    """CMR's search parameters, newest granules first. `limit` counts granules, not scenes."""
    params: dict[str, str | int] = {
        "short_name": SHORT_NAME,
        "version": VERSION,
        "provider": PROVIDER,
        "sort_key": "-start_date",
        "page_size": limit,
    }
    if query.location:
        location = query.location
        params["circle"] = f"{location.lon},{location.lat},{round(query.radius_km * 1000)}"
    if query.date_from or query.date_to:
        start = f"{query.date_from}T00:00:00Z" if query.date_from else ""
        end = f"{query.date_to}T23:59:59Z" if query.date_to else ""
        params["temporal"] = f"{start},{end}"
    return params


def _scene_key_and_start(item: dict[str, Any]) -> tuple[str, datetime] | None:
    """The flight line's id (its GranuleUR without the file extension) and its start time."""
    try:
        granule_ur = item["umm"]["GranuleUR"]
        start = datetime.fromisoformat(
            item["umm"]["TemporalExtent"]["RangeDateTime"]["BeginningDateTime"]
        )
    except (KeyError, TypeError, ValueError):
        return None
    if start.tzinfo is None:
        start = start.replace(tzinfo=UTC)
    return granule_ur.removesuffix(".bin").removesuffix(".hdr"), start


def to_observation(granules: list[dict[str, Any]]) -> Observation | None:
    """
    Builds one scene from the CMR granules that share its flight line: one when CMR has indexed
    only its .bin or only its .hdr so far, otherwise both. Uses the first granule's own location
    and time (both granules carry the same ones) and every granule's own file.
    """
    try:
        umm = granules[0]["umm"]
        scene_id = umm["GranuleUR"].removesuffix(".bin").removesuffix(".hdr")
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

    files: list[DataFile] = []
    for granule in granules:
        files.extend(data_files(granule.get("umm", {})))
    # CMR doesn't return the pair in a fixed order; the data file reads better listed first.
    files.sort(key=lambda file: file.name.endswith(".hdr"))

    return Observation(
        id=scene_id,
        sensor="AVIRIS-NG",
        archive=ARCHIVE,
        place=place_name(center_of(footprint)),
        collected_on=start.astimezone(UTC).date(),
        collected_at=start.astimezone(UTC),
        footprint=footprint,
        pixel_size_m=PIXEL_SIZE_M,
        pixel_size_approximate=PIXEL_SIZE_APPROXIMATE,
        bands=BANDS,
        wavelength_nm=WAVELENGTH_NM,
        files=files,
        dataset_url=DATASET_URL,
    )


def data_files(umm: dict[str, Any]) -> list[DataFile]:
    """
    One granule's own file: its https download link and size, with a plain label for whether
    it's the reflectance data or the header a reader needs alongside it. Skips the .sha256
    checksum link CMR lists next to it, which isn't image data. NASA asks for an Earthdata login
    when the link is opened, so each user logs in with their own free account.
    """
    size_bytes = None
    granule = umm.get("DataGranule")
    archived = granule.get("ArchiveAndDistributionInformation") if isinstance(granule, dict) else None
    for item in archived if isinstance(archived, list) else []:
        if isinstance(item, dict):
            try:
                size_bytes = int(item["SizeInBytes"])
            except (KeyError, TypeError, ValueError):
                size_bytes = None
            break

    links = umm.get("RelatedUrls")
    for link in links if isinstance(links, list) else []:
        if not isinstance(link, dict) or link.get("Type") != "GET DATA":
            continue
        url = link.get("URL")
        if not isinstance(url, str) or not url.startswith("https://") or url.endswith(".sha256"):
            continue
        name = url.rsplit("/", 1)[-1]
        label = "Header file" if name.endswith(".hdr") else "Reflectance data"
        return [DataFile(name=name, label=label, url=url, size_bytes=size_bytes)]
    return []


async def _fetch(client: httpx2.AsyncClient, params: dict[str, str | int]) -> list[dict[str, Any]]:
    try:
        response = await client.get(CMR_GRANULES_URL, params=params)
        response.raise_for_status()
        return response.json()["items"]
    except (httpx2.HTTPError, ValueError, KeyError) as error:
        raise NasaSearchError(f"NASA CMR search failed: {error!r}") from error

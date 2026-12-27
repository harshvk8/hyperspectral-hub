"""Turning NASA's scene records into the common features, and merging EMIT's two versions."""

import asyncio
import copy
from datetime import UTC, date, datetime

import pytest

from app import emit
from app.models import Coordinates, Observation, SearchQuery
from tests.fake_nasa import FakeCmr, cmr_answer

# The saved scenes, newest first. The last three are in both versions, so they come as 002.
NEWEST_FIRST = [
    "EMIT_L2A_RFL_001_20240402T192219_2409313_009",
    "EMIT_L2A_RFL_001_20240329T205856_2408914_010",
    "EMIT_L2A_RFL_001_20240325T223403_2408515_006",
    "EMIT_L2A_RFL_002_20240325T223352",
    "EMIT_L2A_RFL_002_20240325T223340",
    "EMIT_L2A_RFL_002_20240325T223328",
]


def find(cmr: FakeCmr, query: SearchQuery, limit: int = 100) -> list[Observation]:
    async def run() -> list[Observation]:
        async with cmr.client() as client:
            return await emit.find_scenes(client, query, limit)

    return asyncio.run(run())


def test_search_parameters_for_a_place_and_dates():
    query = SearchQuery(
        location=Coordinates(lat=37.52, lon=-117.23),
        radius_km=50,
        date_from=date(2024, 3, 1),
        date_to=date(2024, 4, 30),
    )
    assert emit.cmr_params(query, "002", 100) == {
        "short_name": "EMITL2ARFL",
        "version": "002",
        "provider": "LPCLOUD",
        "sort_key": "-start_date",
        "page_size": 100,
        "circle": "-117.23,37.52,50000",
        "temporal": "2024-03-01T00:00:00Z,2024-04-30T23:59:59Z",
    }


def test_search_parameters_leave_out_unset_filters():
    from_only = SearchQuery(date_from=date(2026, 11, 1))
    to_only = SearchQuery(date_to=date(2022, 8, 31))
    assert emit.cmr_params(from_only, "001", 10)["temporal"] == "2026-11-01T00:00:00Z,"
    assert emit.cmr_params(to_only, "001", 10)["temporal"] == ",2022-08-31T23:59:59Z"

    params = emit.cmr_params(SearchQuery(), "001", 10)
    assert "circle" not in params
    assert "temporal" not in params


def test_a_scene_record_becomes_an_observation():
    record = cmr_answer("002")["items"][-1]
    start, observation = emit.to_observation(record)

    assert start == datetime(2024, 3, 25, 22, 33, 28, tzinfo=UTC)
    assert observation.id == "EMIT_L2A_RFL_002_20240325T223328"
    assert observation.sensor == "EMIT"
    assert observation.archive == "NASA Earthdata"
    assert observation.collected_on == date(2024, 3, 25)
    # CMR repeats the first corner at the end; the website's contract doesn't.
    assert observation.footprint == [
        (-118.6561, 36.8895),
        (-118.0299, 36.3569),
        (-117.3404, 36.8403),
        (-117.9652, 37.3793),
    ]
    # The text the website's formatCoordinates gives for the scene's centre.
    assert observation.place == "36.87° N, 118.00° W"
    assert observation.pixel_size_m == 60
    assert observation.bands == 285
    assert observation.wavelength_nm == (380, 2500)
    assert observation.preview_url == (
        "https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/"
        "EMIT_L2A_RFL_002_20240325T223328/EMIT_L2A_RFL_002_20240325T223328.png"
    )


@pytest.mark.parametrize("version", ["001", "002"])
def test_every_saved_scene_has_its_public_preview(version):
    for record in cmr_answer(version)["items"]:
        _, observation = emit.to_observation(record)
        assert observation.preview_url == (
            "https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/"
            f"EMITL2ARFL.{version}/{observation.id}/{observation.id}.png"
        )


def _without_https_preview(links: list) -> list:
    return [
        link
        for link in links
        if not (link["Type"] == "GET RELATED VISUALIZATION" and link["URL"].startswith("https://"))
    ]


@pytest.mark.parametrize(
    "change_links",
    [
        pytest.param(lambda links: [], id="no links"),
        pytest.param(_without_https_preview, id="only the s3 preview"),
        pytest.param(lambda links: None, id="links missing"),
        pytest.param(lambda links: "not a list", id="links not a list"),
        pytest.param(
            lambda links: [{"Type": "GET RELATED VISUALIZATION"}], id="preview without a URL"
        ),
        pytest.param(
            lambda links: [{"Type": "GET RELATED VISUALIZATION", "URL": "http://example.org/a.png"}],
            id="preview over plain http",
        ),
    ],
)
def test_a_scene_without_a_usable_preview_is_kept_without_one(change_links):
    record = copy.deepcopy(cmr_answer("002")["items"][-1])
    links = change_links(record["umm"]["RelatedUrls"])
    if links is None:
        del record["umm"]["RelatedUrls"]
    else:
        record["umm"]["RelatedUrls"] = links

    _, observation = emit.to_observation(record)
    assert observation.id == "EMIT_L2A_RFL_002_20240325T223328"
    assert observation.preview_url is None


def test_records_without_a_time_or_an_outline_are_skipped():
    record = cmr_answer("002")["items"][0]
    no_time = copy.deepcopy(record)
    del no_time["umm"]["TemporalExtent"]
    no_outline = copy.deepcopy(record)
    no_outline["umm"]["SpatialExtent"]["HorizontalSpatialDomain"]["Geometry"] = {
        "BoundingRectangles": [
            {
                "WestBoundingCoordinate": -118,
                "EastBoundingCoordinate": -117,
                "SouthBoundingCoordinate": 36,
                "NorthBoundingCoordinate": 37,
            }
        ]
    }

    assert emit.to_observation(no_time) is None
    assert emit.to_observation(no_outline) is None
    assert emit.to_observation({}) is None


def test_both_versions_are_searched_and_a_scene_in_both_is_kept_once_as_002(cmr):
    scenes = find(cmr, SearchQuery())
    assert sorted(request.url.params["version"] for request in cmr.requests) == ["001", "002"]
    assert [scene.id for scene in scenes] == NEWEST_FIRST


def test_only_the_newest_scenes_are_kept(cmr):
    assert [scene.id for scene in find(cmr, SearchQuery(), limit=4)] == NEWEST_FIRST[:4]
    assert {request.url.params["page_size"] for request in cmr.requests} == {"4"}


@pytest.mark.parametrize("fake", [FakeCmr(status_code=503), FakeCmr(unreachable=True)])
def test_nasa_failures_raise_a_search_error(fake):
    with pytest.raises(emit.NasaSearchError):
        find(fake, SearchQuery())

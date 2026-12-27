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
    assert emit.cmr_params(query, "EMITL2ARFL", "002", 100) == {
        "short_name": "EMITL2ARFL",
        "version": "002",
        "provider": "LPCLOUD",
        "sort_key": "-start_date",
        "page_size": 100,
        "circle": "-117.23,37.52,50000",
        "temporal": "2024-03-01T00:00:00Z,2024-04-30T23:59:59Z",
    }
    assert emit.cmr_params(query, "EMITL2BMIN", "002", 100)["short_name"] == "EMITL2BMIN"


def test_search_parameters_leave_out_unset_filters():
    from_only = SearchQuery(date_from=date(2026, 11, 1))
    to_only = SearchQuery(date_to=date(2022, 8, 31))
    assert (
        emit.cmr_params(from_only, "EMITL2ARFL", "001", 10)["temporal"] == "2026-11-01T00:00:00Z,"
    )
    assert emit.cmr_params(to_only, "EMITL2ARFL", "001", 10)["temporal"] == ",2022-08-31T23:59:59Z"

    params = emit.cmr_params(SearchQuery(), "EMITL2ARFL", "001", 10)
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
    assert observation.collected_at == datetime(2024, 3, 25, 22, 33, 28, tzinfo=UTC)
    assert observation.cloud_cover_percent == 17
    assert observation.solar_zenith_deg == 49.80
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


def test_a_scene_lists_its_data_files_with_sizes_and_its_dataset():
    _, observation = emit.to_observation(cmr_answer("002")["items"][-1])
    base = (
        "https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-protected/EMITL2ARFL.002/"
        "EMIT_L2A_RFL_002_20240325T223328/"
    )
    assert [file.model_dump() for file in observation.files] == [
        {
            "name": "EMIT_L2A_RFL_002_20240325T223328.nc",
            "label": "Surface reflectance",
            "url": base + "EMIT_L2A_RFL_002_20240325T223328.nc",
            "size_bytes": observation.files[0].size_bytes,
        },
        {
            "name": "EMIT_L2A_RFLUNCERT_002_20240325T223328.nc",
            "label": "Reflectance uncertainty",
            "url": base + "EMIT_L2A_RFLUNCERT_002_20240325T223328.nc",
            "size_bytes": observation.files[1].size_bytes,
        },
    ]
    assert all(file.size_bytes and file.size_bytes > 1_000_000_000 for file in observation.files)
    assert observation.dataset_url == "https://doi.org/10.5067/EMIT/EMITL2ARFL.002"


def test_version_001_scenes_also_list_their_mask_file():
    _, observation = emit.to_observation(cmr_answer("001")["items"][0])
    assert [file.label for file in observation.files] == [
        "Surface reflectance",
        "Cloud and quality masks",
        "Reflectance uncertainty",
    ]
    assert observation.dataset_url == "https://doi.org/10.5067/EMIT/EMITL2ARFL.001"


def test_files_skip_links_a_browser_cannot_use_and_keep_unknown_sizes_empty():
    record = copy.deepcopy(cmr_answer("002")["items"][-1])
    umm = record["umm"]
    umm["RelatedUrls"] = [
        {"Type": "GET DATA", "URL": "https://example.org/EMIT_L2A_RFL_X.nc"},
        {"Type": "GET DATA", "URL": "https://example.org/EMIT_L2A_NEW_X.nc"},
        {"Type": "GET DATA VIA DIRECT ACCESS", "URL": "s3://bucket/EMIT_L2A_RFL_X.nc"},
        {"Type": "GET DATA", "URL": "ftp://example.org/EMIT_L2A_RFL_X.nc"},
        {"Type": "GET DATA"},
        "not a link",
    ]
    umm["DataGranule"] = "not a dict"
    del umm["AdditionalAttributes"]

    _, observation = emit.to_observation(record)
    assert [(file.name, file.label, file.size_bytes) for file in observation.files] == [
        ("EMIT_L2A_RFL_X.nc", "Surface reflectance", None),
        ("EMIT_L2A_NEW_X.nc", "Data file", None),
    ]
    assert observation.dataset_url is None


@pytest.mark.parametrize(
    ("cloud_cover", "solar_zenith", "expected"),
    [
        (0, "0", (0, 0)),
        (100, "89.9", (100, 89.9)),
        (12.5, "40", (12.5, 40)),
        (None, None, (None, None)),
        (-1, "-5", (None, None)),
        (101, "91", (None, None)),
        ("lots", "high", (None, None)),
        (True, ["40"], (None, None)),
    ],
)
def test_cloud_cover_and_sun_angle_are_kept_only_when_they_make_sense(
    cloud_cover, solar_zenith, expected
):
    record = copy.deepcopy(cmr_answer("002")["items"][-1])
    umm = record["umm"]
    umm["CloudCover"] = cloud_cover
    for item in umm["AdditionalAttributes"]:
        if item["Name"] == "SOLAR_ZENITH":
            item["Values"] = [solar_zenith]

    _, observation = emit.to_observation(record)
    assert (observation.cloud_cover_percent, observation.solar_zenith_deg) == expected


def test_a_scene_without_cloud_cover_or_sun_angle_is_kept():
    record = copy.deepcopy(cmr_answer("002")["items"][-1])
    del record["umm"]["CloudCover"]
    del record["umm"]["AdditionalAttributes"]

    _, observation = emit.to_observation(record)
    assert observation.id == "EMIT_L2A_RFL_002_20240325T223328"
    assert (observation.cloud_cover_percent, observation.solar_zenith_deg) == (None, None)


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
    rfl_versions = sorted(
        request.url.params["version"]
        for request in cmr.requests
        if request.url.params["short_name"] == "EMITL2ARFL"
    )
    assert rfl_versions == ["001", "002"]
    assert [scene.id for scene in scenes] == NEWEST_FIRST


def test_the_mineral_and_methane_products_are_searched_too(cmr):
    find(cmr, SearchQuery())
    requested = {
        (request.url.params["short_name"], request.url.params["version"])
        for request in cmr.requests
    }
    assert requested == {
        ("EMITL2ARFL", "001"),
        ("EMITL2ARFL", "002"),
        ("EMITL2BMIN", "001"),
        ("EMITL2BMIN", "002"),
        ("EMITL2BCH4ENH", "002"),
        ("EMITL2BCH4ENH", "003"),
    }


def test_only_the_newest_scenes_are_kept(cmr):
    assert [scene.id for scene in find(cmr, SearchQuery(), limit=4)] == NEWEST_FIRST[:4]
    assert {request.url.params["page_size"] for request in cmr.requests} == {"4"}


def test_a_scene_gets_the_mineral_and_methane_files_that_exist_for_it(cmr):
    scenes = {scene.id: scene for scene in find(cmr, SearchQuery())}

    # Has newer (v002 mineral, v003 methane) products.
    newest = scenes["EMIT_L2A_RFL_002_20240325T223328"]
    assert [file.label for file in newest.files] == [
        "Surface reflectance",
        "Reflectance uncertainty",
        "Mineral identification",
        "Mineral identification uncertainty",
        "Methane enhancement",
        "Methane enhancement (derivative 1)",
        "Methane enhancement (derivative 2)",
        "Methane sensitivity",
        "Methane enhancement uncertainty",
    ]

    # Has no v002 mineral or v003 methane granule, only the older versions of each.
    older = scenes["EMIT_L2A_RFL_001_20240329T205856_2408914_010"]
    assert [file.label for file in older.files] == [
        "Surface reflectance",
        "Cloud and quality masks",
        "Reflectance uncertainty",
        "Mineral identification",
        "Mineral identification uncertainty",
        "Methane enhancement",
        "Methane sensitivity",
        "Methane enhancement uncertainty",
    ]


@pytest.mark.parametrize("fake", [FakeCmr(status_code=503), FakeCmr(unreachable=True)])
def test_nasa_failures_raise_a_search_error(fake):
    with pytest.raises(emit.NasaSearchError):
        find(fake, SearchQuery())

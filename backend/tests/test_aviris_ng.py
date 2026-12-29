"""Turning NASA's AVIRIS-NG granule pairs into the common features."""

import asyncio
import copy
from datetime import date

import pytest

from app import aviris_ng
from app.models import Coordinates, Observation, SearchQuery
from tests.fake_nasa import FakeCmr, cmr_answer

SHORT_NAME = "AVIRIS-NG_L2_Reflectance_2110"

# The saved flight lines, newest first. The last one has only its .bin granule: CMR hadn't
# indexed its .hdr yet when this was saved.
NEWEST_FIRST = [
    "AVIRIS-NG_L2_Reflectance.ang20220917t211723_rfl_v2aa1a_img",
    "AVIRIS-NG_L2_Reflectance.ang20220917t204455_rfl_v2aa1a_img",
    "AVIRIS-NG_L2_Reflectance.ang20220917t203742_rfl_v2aa1a_img",
    "AVIRIS-NG_L2_Reflectance.ang20220917t203257_rfl_v2aa1a_img",
]


def find(cmr: FakeCmr, query: SearchQuery, limit: int = 100) -> list[Observation]:
    async def run() -> list[Observation]:
        async with cmr.client() as client:
            return await aviris_ng.find_scenes(client, query, limit)

    return asyncio.run(run())


def test_search_parameters_for_a_place_and_dates():
    query = SearchQuery(
        location=Coordinates(lat=34.3, lon=-118.5),
        radius_km=50,
        date_from=date(2022, 9, 1),
        date_to=date(2022, 9, 30),
    )
    assert aviris_ng.cmr_params(query, 100) == {
        "short_name": SHORT_NAME,
        "version": "1",
        "provider": "ORNL_CLOUD",
        "sort_key": "-start_date",
        "page_size": 100,
        "circle": "-118.5,34.3,50000",
        "temporal": "2022-09-01T00:00:00Z,2022-09-30T23:59:59Z",
    }


def test_search_parameters_leave_out_unset_filters():
    params = aviris_ng.cmr_params(SearchQuery(), 10)
    assert "circle" not in params
    assert "temporal" not in params


def test_a_granule_pair_becomes_one_scene_with_both_files():
    items = cmr_answer("1", SHORT_NAME)["items"]
    # The newest flight line: its .bin, then its .hdr.
    observation = aviris_ng.to_observation(items[:2])

    assert observation is not None
    assert observation.id == "AVIRIS-NG_L2_Reflectance.ang20220917t211723_rfl_v2aa1a_img"
    assert observation.sensor == "AVIRIS-NG"
    assert observation.archive == "NASA ORNL DAAC"
    assert observation.pixel_size_m == 4
    assert observation.pixel_size_approximate is True
    assert observation.bands == 425
    assert observation.wavelength_nm == (380, 2510)
    assert observation.cloud_cover_percent is None
    assert observation.solar_zenith_deg is None
    assert observation.preview_url is None
    assert observation.dataset_url == "https://doi.org/10.3334/ORNLDAAC/2110"
    assert [(file.name, file.label) for file in observation.files] == [
        ("ang20220917t211723_rfl_v2aa1a_img.bin", "Reflectance data"),
        ("ang20220917t211723_rfl_v2aa1a_img.hdr", "Header file"),
    ]
    assert all(file.size_bytes and file.size_bytes > 0 for file in observation.files)


def test_a_scene_with_only_its_bin_granule_keeps_just_that_file():
    items = cmr_answer("1", SHORT_NAME)["items"]
    bin_only = next(
        item for item in items if item["umm"]["GranuleUR"].endswith("203257_rfl_v2aa1a_img.bin")
    )

    observation = aviris_ng.to_observation([bin_only])

    assert observation is not None
    assert [file.label for file in observation.files] == ["Reflectance data"]


def test_the_checksum_link_is_not_listed_as_a_file():
    items = cmr_answer("1", SHORT_NAME)["items"]
    files = aviris_ng.data_files(items[0]["umm"])
    assert all(not file.name.endswith(".sha256") for file in files)


def test_a_string_sized_file_is_still_read():
    record = copy.deepcopy(cmr_answer("1", SHORT_NAME)["items"][0])
    record["umm"]["DataGranule"]["ArchiveAndDistributionInformation"][0]["SizeInBytes"] = "12345"
    files = aviris_ng.data_files(record["umm"])
    assert files[0].size_bytes == 12345


def test_records_without_a_time_or_an_outline_are_skipped():
    record = cmr_answer("1", SHORT_NAME)["items"][0]
    no_time = copy.deepcopy(record)
    del no_time["umm"]["TemporalExtent"]
    no_outline = copy.deepcopy(record)
    no_outline["umm"]["SpatialExtent"]["HorizontalSpatialDomain"]["Geometry"] = {
        "BoundingRectangles": [
            {
                "WestBoundingCoordinate": -118,
                "EastBoundingCoordinate": -117,
                "SouthBoundingCoordinate": 34,
                "NorthBoundingCoordinate": 35,
            }
        ]
    }

    assert aviris_ng.to_observation([no_time]) is None
    assert aviris_ng.to_observation([no_outline]) is None
    assert aviris_ng.to_observation([{}]) is None


def test_flight_lines_are_merged_by_granule_ur_without_its_extension(cmr):
    scenes = find(cmr, SearchQuery())
    assert [scene.id for scene in scenes] == NEWEST_FIRST
    assert {request.url.params["short_name"] for request in cmr.requests} == {SHORT_NAME}


def test_only_the_newest_scenes_are_kept(cmr):
    assert [scene.id for scene in find(cmr, SearchQuery(), limit=2)] == NEWEST_FIRST[:2]
    # Asks for more granules than scenes, since each scene can be two granules.
    assert {request.url.params["page_size"] for request in cmr.requests} == {"4"}


@pytest.mark.parametrize("fake", [FakeCmr(status_code=503), FakeCmr(unreachable=True)])
def test_nasa_failures_raise_a_search_error(fake):
    with pytest.raises(aviris_ng.NasaSearchError):
        find(fake, SearchQuery())

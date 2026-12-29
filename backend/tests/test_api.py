"""The /api/search endpoint, with NASA's answers served from the saved records."""

import pytest
from fastapi.testclient import TestClient

from app.main import CLIENT_ID, app
from tests.fake_nasa import FakeCmr

CUPRITE = {"lat": 37.52, "lon": -117.23}

# The fields of SearchResult in frontend/src/types/observation.ts.
WEBSITE_FIELDS = {
    "id",
    "sensor",
    "archive",
    "place",
    "collectedOn",
    "collectedAt",
    "footprint",
    "pixelSizeM",
    "pixelSizeApproximate",
    "bands",
    "wavelengthNm",
    "cloudCoverPercent",
    "solarZenithDeg",
    "previewUrl",
    "files",
    "datasetUrl",
    "center",
    "distanceKm",
}

# The saved scenes from Cuprite: 0, 23, 58, 60, 90 and 95 km away.
CLOSEST_FIRST = [
    "EMIT_L2A_RFL_002_20240325T223340",
    "EMIT_L2A_RFL_002_20240325T223352",
    "EMIT_L2A_RFL_002_20240325T223328",
    "EMIT_L2A_RFL_001_20240329T205856_2408914_010",
    "EMIT_L2A_RFL_001_20240402T192219_2409313_009",
    "EMIT_L2A_RFL_001_20240325T223403_2408515_006",
]

NO_ANSWER = {"detail": "NASA's search service didn't answer. Try again in a minute."}


def search(api_with, cmr, body):
    with api_with(cmr) as api:
        return api.post("/api/search", json=body)


def test_results_have_the_websites_shape(api_with, cmr):
    response = search(api_with, cmr, {"location": CUPRITE, "radiusKm": 100})
    assert response.status_code == 200

    result = response.json()[0]
    assert set(result) == WEBSITE_FIELDS
    assert result["id"] == "EMIT_L2A_RFL_002_20240325T223340"
    assert result["sensor"] == "EMIT"
    assert result["archive"] == "NASA Earthdata"
    assert result["collectedOn"] == "2024-03-25"
    assert result["collectedAt"] == "2024-03-25T22:33:40Z"
    assert (result["cloudCoverPercent"], result["solarZenithDeg"]) == (45, 50.57)
    assert len(result["footprint"]) == 4
    assert all(len(corner) == 2 for corner in result["footprint"])
    assert set(result["center"]) == {"lat", "lon"}
    assert result["place"].endswith("° W")
    assert (result["pixelSizeM"], result["bands"], result["wavelengthNm"]) == (60, 285, [380, 2500])
    assert result["pixelSizeApproximate"] is False
    assert result["distanceKm"] == 0
    assert result["datasetUrl"] == "https://doi.org/10.5067/EMIT/EMITL2ARFL.002"
    assert [(file["label"], file["sizeBytes"]) for file in result["files"]] == [
        ("Surface reflectance", 1876560138),
        ("Reflectance uncertainty", 1851119557),
        ("Mineral identification", 43588860),
        ("Mineral identification uncertainty", 49408418),
        ("Methane enhancement", 11661439),
        ("Methane enhancement (derivative 1)", 11664398),
        ("Methane enhancement (derivative 2)", 11659222),
        ("Methane sensitivity", 10556301),
        ("Methane enhancement uncertainty", 10493325),
    ]
    assert all(set(file) == {"name", "label", "url", "sizeBytes"} for file in result["files"])
    # The public preview link, not a signed one that would expire.
    assert result["previewUrl"] == (
        "https://data.lpdaac.earthdatacloud.nasa.gov/lp-prod-public/EMITL2ARFL.002/"
        "EMIT_L2A_RFL_002_20240325T223340/EMIT_L2A_RFL_002_20240325T223340.png"
    )


def test_an_aviris_ng_result_has_the_websites_shape_too(api_with, cmr):
    results = search(api_with, cmr, {"sensors": ["AVIRIS-NG"]}).json()
    assert {result["id"] for result in results} == {
        "AVIRIS-NG_L2_Reflectance.ang20220917t211723_rfl_v2aa1a_img",
        "AVIRIS-NG_L2_Reflectance.ang20220917t204455_rfl_v2aa1a_img",
        "AVIRIS-NG_L2_Reflectance.ang20220917t203742_rfl_v2aa1a_img",
        "AVIRIS-NG_L2_Reflectance.ang20220917t203257_rfl_v2aa1a_img",
    }

    newest = next(r for r in results if r["id"].endswith("211723_rfl_v2aa1a_img"))
    assert set(newest) == WEBSITE_FIELDS
    assert newest["sensor"] == "AVIRIS-NG"
    assert newest["archive"] == "NASA ORNL DAAC"
    assert (newest["pixelSizeM"], newest["bands"], newest["wavelengthNm"]) == (4, 425, [380, 2510])
    assert newest["pixelSizeApproximate"] is True
    assert (newest["cloudCoverPercent"], newest["solarZenithDeg"]) == (None, None)
    assert newest["previewUrl"] is None
    assert newest["datasetUrl"] == "https://doi.org/10.3334/ORNLDAAC/2110"
    assert [file["label"] for file in newest["files"]] == ["Reflectance data", "Header file"]

    # CMR hadn't indexed this flight line's header file yet, so it keeps just the one file.
    headerless = next(r for r in results if r["id"].endswith("203257_rfl_v2aa1a_img"))
    assert [file["label"] for file in headerless["files"]] == ["Reflectance data"]


def test_results_come_closest_first(api_with, cmr):
    results = search(api_with, cmr, {"location": CUPRITE, "radiusKm": 100}).json()
    assert [result["id"] for result in results] == CLOSEST_FIRST


def test_scenes_outside_the_radius_are_left_out(api_with, cmr):
    # The fake answers the same whatever the radius, so this tests the backend's own check.
    results = search(api_with, cmr, {"location": CUPRITE, "radiusKm": 50}).json()
    assert [result["id"] for result in results] == CLOSEST_FIRST[:2]
    assert all(result["distanceKm"] <= 50 for result in results)


def test_dates_count_by_the_day_a_scene_was_collected(api_with, cmr):
    # The fake answers the same whatever the dates, so this tests the backend's own check.
    results = search(api_with, cmr, {"dateFrom": "2024-03-29", "dateTo": "2024-04-02"}).json()
    assert [result["id"] for result in results] == [
        "EMIT_L2A_RFL_001_20240402T192219_2409313_009",
        "EMIT_L2A_RFL_001_20240329T205856_2408914_010",
    ]


def test_without_a_place_there_is_no_distance_and_newest_comes_first(api_with, cmr):
    # 6 EMIT scenes plus the 4 saved AVIRIS-NG flight lines.
    results = search(api_with, cmr, {}).json()
    assert [result["distanceKm"] for result in results] == [None] * 10
    dates = [result["collectedOn"] for result in results]
    assert dates == sorted(dates, reverse=True)


@pytest.mark.parametrize(
    "body",
    [
        {"sensors": ["PRISMA", "EnMAP"]},
        {"maxPixelSizeM": 1},  # Finer than EMIT's 60 m and AVIRIS-NG's nominal 4 m.
        {"minBands": 500},  # More than EMIT's 285 and AVIRIS-NG's 425.
    ],
)
def test_filters_no_sensor_can_meet_find_nothing_without_asking_nasa(api_with, cmr, body):
    response = search(api_with, cmr, body)
    assert response.status_code == 200
    assert response.json() == []
    assert cmr.requests == []


def test_filters_emit_meets_still_search(api_with, cmr):
    body = {"sensors": ["PRISMA", "EMIT"], "maxPixelSizeM": 60, "minBands": 285}
    assert len(search(api_with, cmr, body).json()) == 6


def test_filters_aviris_ng_meets_still_search(api_with, cmr):
    body = {"sensors": ["PRISMA", "AVIRIS-NG"], "maxPixelSizeM": 4, "minBands": 425}
    assert len(search(api_with, cmr, body).json()) == 4


@pytest.mark.parametrize(
    "body",
    [
        {"location": {"lat": 91, "lon": 0}},
        {"location": {"lat": 0, "lon": -181}},
        {"radiusKm": 5},
        {"radiusKm": 501},
        {"dateFrom": "2024-05-01", "dateTo": "2024-04-01"},
        {"dateFrom": "not a date"},
        {"sensors": ["Landsat"]},
        {"maxPixelSizeM": 0},
        {"minBands": 0},
    ],
)
def test_invalid_searches_are_refused(api_with, cmr, body):
    assert search(api_with, cmr, body).status_code == 422
    assert cmr.requests == []


@pytest.mark.parametrize("fake", [FakeCmr(status_code=503), FakeCmr(unreachable=True)])
def test_nasa_failures_give_a_clear_error(api_with, fake):
    response = search(api_with, fake, {"location": CUPRITE})
    assert response.status_code == 502
    assert response.json() == NO_ANSWER


def test_requests_to_nasa_carry_the_client_id():
    with TestClient(app):
        assert app.state.http.headers["Client-Id"] == CLIENT_ID

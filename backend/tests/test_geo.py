"""
The expected numbers came from the website's earlier TypeScript version of this maths
(frontend/src/utils/geo.ts, before the website started asking this backend), run on the same
inputs.
"""

import pytest

from app.geo import center_of, distance_to_footprint_km
from app.models import Coordinates

SQUARE = [(-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0)]
# The outline of a real EMIT scene: EMIT_L2A_RFL_002_20240325T223328.
SCENE = [(-118.6561, 36.8895), (-118.0299, 36.3569), (-117.3404, 36.8403), (-117.9652, 37.3793)]
# A small square just across the antimeridian from the search point.
# A small square with corners on both sides of the antimeridian, centred at 179.95° W.
ACROSS_DATELINE_BOTH_SIDES = [(179.9, -0.1), (-179.8, -0.1), (-179.8, 0.1), (179.9, 0.1)]
ACROSS_DATELINE = [(-179.9, -0.1), (-179.7, -0.1), (-179.7, 0.1), (-179.9, 0.1)]


@pytest.mark.parametrize(
    ("lat", "lon", "footprint", "expected_km"),
    [
        (0, 0, SQUARE, 0),
        (0, 2, SQUARE, 111.32),
        (2, 2, SQUARE, 157.38230993974594),
        (36.87, -118.0, SCENE, 0),
        (37.52, -117.23, SCENE, 58.38635146772395),
        (0, 179.5, ACROSS_DATELINE, 66.79200000000253),
    ],
)
def test_distance_matches_the_website(lat, lon, footprint, expected_km):
    distance = distance_to_footprint_km(Coordinates(lat=lat, lon=lon), footprint)
    assert distance == pytest.approx(expected_km, abs=1e-9)


def test_centre_of_a_footprint_across_the_antimeridian_stays_there():
    center = center_of(ACROSS_DATELINE_BOTH_SIDES)
    assert center.lat == pytest.approx(0, abs=1e-9)
    assert center.lon == pytest.approx(-179.95, abs=1e-9)


def test_centre_matches_the_website():
    center = center_of(SCENE)
    assert center.lat == pytest.approx(36.8665, abs=1e-9)
    assert center.lon == pytest.approx(-117.9979, abs=1e-9)

"""
Footprint centres, and distances from a search point to a footprint.
"""

import math

from app.models import Coordinates, Position

KM_PER_DEGREE = 111.32

# A corner on a flat local map: km east and km north of the search point.
Point = tuple[float, float]


def center_of(footprint: list[Position]) -> Coordinates:
    """
    Centre of a footprint. A footprint that crosses the antimeridian (180° longitude) gets its
    centre there, not on the far side of the Earth: longitudes are measured from the first corner,
    so 179.9° and -179.9° count as 0.2° apart.
    """
    first_lon = footprint[0][0]
    offsets = [_wrap(lon - first_lon) for lon, _ in footprint]
    lon = _wrap(first_lon + sum(offsets) / len(offsets))
    lat = sum(corner[1] for corner in footprint) / len(footprint)
    return Coordinates(lat=lat, lon=lon)


def _wrap(lon: float) -> float:
    """A longitude, or a difference of longitudes, brought into [-180, 180)."""
    return ((lon + 180) % 360) - 180


def place_name(center: Coordinates) -> str:
    """
    None of the archives searched here give scenes a place name, so a scene's place is its
    centre, written the way the website writes coordinates (formatCoordinates in
    frontend/src/utils/format.ts).
    """
    latitude = f"{abs(center.lat):.2f}° {'N' if center.lat >= 0 else 'S'}"
    longitude = f"{abs(center.lon):.2f}° {'E' if center.lon >= 0 else 'W'}"
    return f"{latitude}, {longitude}"


def distance_to_footprint_km(point: Coordinates, footprint: list[Position]) -> float:
    """Distance in km from a point to a footprint: 0 when the point is inside it."""
    # Work on a flat local map (km east and north of the point). That is accurate enough for the
    # few-hundred-km distances searched here, and keeps the maths simple.
    km_per_degree_lon = KM_PER_DEGREE * math.cos(math.radians(point.lat))
    corners: list[Point] = [
        (_wrap(lon - point.lon) * km_per_degree_lon, (lat - point.lat) * KM_PER_DEGREE)
        for lon, lat in footprint
    ]

    if _contains_origin(corners):
        return 0.0

    return min(
        _distance_from_origin_to_segment(corner, corners[(i + 1) % len(corners)])
        for i, corner in enumerate(corners)
    )


def _contains_origin(polygon: list[Point]) -> bool:
    """Ray casting: is the origin inside the polygon?"""
    inside = False
    j = len(polygon) - 1
    for i in range(len(polygon)):
        (ax, ay), (bx, by) = polygon[i], polygon[j]
        if (ay > 0) != (by > 0) and ((bx - ax) * -ay) / (by - ay) + ax > 0:
            inside = not inside
        j = i
    return inside


def _distance_from_origin_to_segment(a: Point, b: Point) -> float:
    dx = b[0] - a[0]
    dy = b[1] - a[1]
    length_squared = dx * dx + dy * dy
    t = 0.0 if length_squared == 0 else max(0.0, min(1.0, -(a[0] * dx + a[1] * dy) / length_squared))
    return math.hypot(a[0] + t * dx, a[1] + t * dy)

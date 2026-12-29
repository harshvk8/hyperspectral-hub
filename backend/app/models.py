"""
The data contract shared with the website.

It mirrors frontend/src/types/observation.ts: the same fields, with the same camelCase names in
JSON. Python code uses the snake_case names. If you change one side, change the other.
"""

from datetime import date, datetime
from typing import Literal, Self

from pydantic import BaseModel, ConfigDict, Field, model_validator
from pydantic.alias_generators import to_camel

Sensor = Literal["EMIT", "AVIRIS-NG", "Hyperion", "EnMAP", "PRISMA"]

# A point on the ground as (longitude, latitude) in decimal degrees: the GeoJSON order.
Position = tuple[float, float]


class Model(BaseModel):
    """snake_case names in Python, camelCase in JSON."""

    model_config = ConfigDict(
        alias_generator=to_camel, validate_by_name=True, validate_by_alias=True
    )


class Coordinates(Model):
    lat: float = Field(ge=-90, le=90)
    lon: float = Field(ge=-180, le=180)


class DataFile(Model):
    """One of a scene's data files at its archive."""

    name: str
    label: str = Field(description="What the file holds, in plain words.")
    url: str = Field(description="Download link. The archive asks the user to log in.")
    size_bytes: int | None = Field(default=None, ge=0, description="Null when unknown.")


class Observation(Model):
    """
    One hyperspectral acquisition, described by the small set of features that every archive can
    be mapped onto: where, when, which sensor, and how fine the spatial and spectral sampling are.
    """

    id: str
    sensor: Sensor
    archive: str = Field(description="Archive that hosts the data.")
    place: str = Field(description="Human-readable place name.")
    collected_on: date
    collected_at: datetime | None = Field(
        default=None,
        description="When collection started, in UTC; null when the archive gives only a date.",
    )
    footprint: list[Position] = Field(
        description="Outline of the scene: its corners in order, without repeating the first."
    )
    pixel_size_m: float = Field(description="Ground size of one pixel, in metres.")
    pixel_size_approximate: bool = Field(
        default=False,
        description=(
            "True when pixel_size_m is a typical value for the sensor rather than this scene's "
            "own: so far only AVIRIS-NG, whose pixels vary by the aircraft's altitude."
        ),
    )
    bands: int = Field(description="Number of spectral bands.")
    wavelength_nm: tuple[float, float] = Field(
        description="Shortest and longest wavelength covered, in nanometres."
    )
    cloud_cover_percent: float | None = Field(
        default=None,
        ge=0,
        le=100,
        description="Share of the scene covered by cloud, as the archive estimates it; null if unknown.",
    )
    solar_zenith_deg: float | None = Field(
        default=None,
        ge=0,
        le=90,
        description="The sun's angle from straight overhead at the scene, in degrees; null if unknown.",
    )
    preview_url: str | None = Field(
        default=None,
        description=(
            "Link to the archive's colour preview image of the scene, which needs no login; "
            "null when there is none."
        ),
    )
    files: list[DataFile] = Field(
        default_factory=list,
        description="The scene's data files. Downloading them needs a login at the archive.",
    )
    dataset_url: str | None = Field(
        default=None,
        description="Page about the dataset the scene belongs to (its DOI); null when unknown.",
    )


class SearchQuery(Model):
    location: Coordinates | None = Field(
        default=None, description="Point to search around; null searches everywhere."
    )
    radius_km: float = Field(default=100, ge=10, le=500)
    date_from: date | None = Field(default=None, description="Inclusive; null for no limit.")
    date_to: date | None = Field(default=None, description="Inclusive; null for no limit.")
    sensors: list[Sensor] = Field(default_factory=list, description="Empty means any sensor.")
    max_pixel_size_m: float | None = Field(
        default=None, gt=0, description="Largest acceptable pixel size in metres; null for any."
    )
    min_bands: int | None = Field(
        default=None, ge=1, description="Smallest acceptable number of bands; null for any."
    )

    @model_validator(mode="after")
    def dates_in_order(self) -> Self:
        if self.date_from and self.date_to and self.date_from > self.date_to:
            raise ValueError("dateFrom is after dateTo")
        return self


class SearchResult(Observation):
    center: Coordinates = Field(description="Centre of the footprint.")
    distance_km: float | None = Field(
        description=(
            "Distance from the search point to the footprint (0 when it covers the point); "
            "null without a location."
        )
    )

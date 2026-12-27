import type { Sensor } from '@/data/sensors'

export interface Coordinates {
  lat: number
  lon: number
}

/** A point on the ground as [longitude, latitude] in decimal degrees (the GeoJSON order). */
export type Position = readonly [lon: number, lat: number]

/**
 * One hyperspectral acquisition, described by the small set of features that every archive can be
 * mapped onto: where, when, which sensor, and how fine the spatial and spectral sampling are.
 */
export interface Observation {
  id: string
  sensor: Sensor
  /** Archive that hosts the data. */
  archive: string
  /** Human-readable place name. */
  place: string
  /** Collection date, ISO format (YYYY-MM-DD). */
  collectedOn: string
  /** Outline of the scene on the ground: its corners in order, without repeating the first. */
  footprint: readonly Position[]
  /** Ground size of one pixel, in metres. */
  pixelSizeM: number
  /** Number of spectral bands. */
  bands: number
  /** Shortest and longest wavelength covered, in nanometres. */
  wavelengthNm: readonly [min: number, max: number]
  /** Link to the archive's colour preview image of the scene, which needs no login; null when there is none. */
  previewUrl: string | null
}

export interface SearchQuery {
  /** Point to search around; null searches everywhere. */
  location: Coordinates | null
  radiusKm: number
  /** Inclusive ISO dates; null for no limit. */
  dateFrom: string | null
  dateTo: string | null
  /** Empty means any sensor. */
  sensors: readonly Sensor[]
  /** Largest acceptable pixel size in metres; null for any. */
  maxPixelSizeM: number | null
  /** Smallest acceptable number of bands; null for any. */
  minBands: number | null
}

export interface SearchResult extends Observation {
  /** Centre of the footprint. */
  center: Coordinates
  /** Distance from the search point to the footprint (0 when it covers the point); null without a location. */
  distanceKm: number | null
}

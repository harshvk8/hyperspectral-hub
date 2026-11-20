import { useCallback, useMemo, useState } from 'react'
import type { Sensor } from '@/data/sensors'
import type { Coordinates, SearchQuery } from '@/types/observation'

export const DEFAULT_RADIUS_KM = 100

/** The search radius slider's range and step. */
export const MIN_RADIUS_KM = 10
export const MAX_RADIUS_KM = 500
export const RADIUS_STEP_KM = 10

/** What the user has typed or picked. Text stays as text so half-typed input survives. */
export interface SearchFormValues {
  lat: string
  lon: string
  radiusKm: number
  dateFrom: string
  dateTo: string
  sensors: Sensor[]
  /** Select values: '' means any. */
  maxPixelSizeM: string
  minBands: string
}

export interface SearchFormErrors {
  lat?: string
  lon?: string
  dates?: string
}

const INITIAL_VALUES: SearchFormValues = {
  lat: '',
  lon: '',
  radiusKm: DEFAULT_RADIUS_KM,
  dateFrom: '',
  dateTo: '',
  sensors: [],
  maxPixelSizeM: '',
  minBands: '',
}

const NUMBER_PATTERN = /^[+-]?(\d+\.?\d*|\.\d+)$/

function parseCoordinate(text: string, limit: number): number | null {
  const trimmed = text.trim()
  if (!NUMBER_PATTERN.test(trimmed)) return null
  const value = Number(trimmed)
  return Math.abs(value) <= limit ? value : null
}

/** Rounds a radius to the slider's step and keeps it within the slider's range. */
function toSliderRadius(km: number): number {
  if (!Number.isFinite(km)) return DEFAULT_RADIUS_KM
  const rounded = Math.round(km / RADIUS_STEP_KM) * RADIUS_STEP_KM
  return Math.min(MAX_RADIUS_KM, Math.max(MIN_RADIUS_KM, rounded))
}

/** Turns the raw form into a query. Half-typed or invalid coordinates simply mean "no location". */
function validate(values: SearchFormValues): { query: SearchQuery; errors: SearchFormErrors } {
  const errors: SearchFormErrors = {}
  const lat = parseCoordinate(values.lat, 90)
  const lon = parseCoordinate(values.lon, 180)

  if (values.lat.trim() !== '' && lat === null) errors.lat = 'Enter a latitude from -90 to 90'
  if (values.lon.trim() !== '' && lon === null) errors.lon = 'Enter a longitude from -180 to 180'
  if (values.dateFrom && values.dateTo && values.dateFrom > values.dateTo) {
    errors.dates = 'The end date is before the start date'
  }

  const query: SearchQuery = {
    location: lat !== null && lon !== null ? { lat, lon } : null,
    radiusKm: values.radiusKm,
    dateFrom: values.dateFrom || null,
    dateTo: values.dateTo || null,
    sensors: values.sensors,
    maxPixelSizeM: values.maxPixelSizeM === '' ? null : Number(values.maxPixelSizeM),
    minBands: values.minBands === '' ? null : Number(values.minBands),
  }

  return { query, errors }
}

export function useSearchForm() {
  const [values, setValues] = useState<SearchFormValues>(INITIAL_VALUES)

  const update = useCallback(
    <K extends keyof SearchFormValues>(key: K, value: SearchFormValues[K]) => {
      setValues((current) => ({ ...current, [key]: value }))
    },
    [],
  )

  const toggleSensor = useCallback((sensor: Sensor) => {
    setValues((current) => ({
      ...current,
      sensors: current.sensors.includes(sensor)
        ? current.sensors.filter((selected) => selected !== sensor)
        : [...current.sensors, sensor],
    }))
  }, [])

  const setLocation = useCallback((location: Coordinates, radiusKm?: number) => {
    setValues((current) => ({
      ...current,
      lat: location.lat.toFixed(4),
      lon: location.lon.toFixed(4),
      radiusKm: radiusKm === undefined ? current.radiusKm : toSliderRadius(radiusKm),
    }))
  }, [])

  const reset = useCallback(() => setValues(INITIAL_VALUES), [])

  const { query, errors } = useMemo(() => validate(values), [values])
  const canReset = JSON.stringify(values) !== JSON.stringify(INITIAL_VALUES)

  return { values, errors, query, canReset, update, toggleSensor, setLocation, reset }
}

export type SearchForm = ReturnType<typeof useSearchForm>

import type { Coordinates } from '@/types/observation'
import { distanceKm } from '@/utils/geo'

/** A place found by name. */
export interface Place {
  /** Full name, for example "Salton Sea, Imperial County, California, 92274, United States". */
  name: string
  center: Coordinates
  /** Half the diagonal of the place's bounding box: a search radius that roughly covers it. */
  radiusKm: number
}

/** The fields used from a Nominatim search result. */
interface NominatimResult {
  display_name: string
  lat: string
  lon: string
  /** South, north, west, east, as strings. */
  boundingbox?: [string, string, string, string]
}

const ENDPOINT = 'https://nominatim.openstreetmap.org/search'
const TIMEOUT_MS = 10_000
const MIN_INTERVAL_MS = 1_000

const answers = new Map<string, Place | null>()
let lastRequestAt = 0

/**
 * Turns a place name into coordinates with OpenStreetMap's Nominatim service. Returns null when
 * nothing matches, and throws when the service cannot be reached.
 *
 * Nominatim's usage policy (https://operations.osmfoundation.org/policies/nominatim/) allows at
 * most one request per second, asks clients to cache results, and does not allow
 * search-as-you-type. So the search bar calls this only on Enter, requests are spaced at least a
 * second apart, and answers are remembered for the session.
 */
export async function findPlace(query: string): Promise<Place | null> {
  const key = query.trim().toLowerCase()
  const remembered = answers.get(key)
  if (remembered !== undefined) return remembered

  const wait = lastRequestAt + MIN_INTERVAL_MS - Date.now()
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
  lastRequestAt = Date.now()

  const params = new URLSearchParams({ q: query.trim(), format: 'jsonv2', limit: '1' })
  const response = await fetch(`${ENDPOINT}?${params}`, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!response.ok) throw new Error(`Place search failed (HTTP ${response.status})`)

  const results = (await response.json()) as NominatimResult[]
  const place = results.length > 0 ? toPlace(results[0]) : null
  answers.set(key, place)
  return place
}

function toPlace(result: NominatimResult): Place | null {
  const center = { lat: Number(result.lat), lon: Number(result.lon) }
  if (!Number.isFinite(center.lat) || !Number.isFinite(center.lon)) return null
  const [south, north, west, east] = (result.boundingbox ?? []).map(Number)
  return {
    name: result.display_name,
    center,
    // NaN when there is no bounding box; the form then keeps its default radius.
    radiusKm: distanceKm({ lat: south, lon: west }, { lat: north, lon: east }) / 2,
  }
}

import { SAMPLE_OBSERVATIONS } from '@/data/sampleObservations'
import type { SearchQuery, SearchResult } from '@/types/observation'
import { centerOf, distanceToFootprintKm } from '@/utils/geo'

/**
 * Finds the observations that match a query.
 *
 * For now this filters the bundled sample data. When the Python backend exists, replace the body
 * with a request to it. The signature is the contract the rest of the interface relies on.
 */
export async function searchObservations(query: SearchQuery): Promise<SearchResult[]> {
  const results: SearchResult[] = []

  for (const observation of SAMPLE_OBSERVATIONS) {
    const distanceKm = query.location
      ? distanceToFootprintKm(query.location, observation.footprint)
      : null

    if (distanceKm !== null && distanceKm > query.radiusKm) continue
    if (query.dateFrom && observation.collectedOn < query.dateFrom) continue
    if (query.dateTo && observation.collectedOn > query.dateTo) continue
    if (query.sensors.length > 0 && !query.sensors.includes(observation.sensor)) continue
    if (query.maxPixelSizeM !== null && observation.pixelSizeM > query.maxPixelSizeM) continue
    if (query.minBands !== null && observation.bands < query.minBands) continue

    results.push({ ...observation, center: centerOf(observation.footprint), distanceKm })
  }

  return results.sort(closestThenNewest)
}

function closestThenNewest(a: SearchResult, b: SearchResult): number {
  if (a.distanceKm !== null && b.distanceKm !== null && a.distanceKm !== b.distanceKm) {
    return a.distanceKm - b.distanceKm
  }
  return b.collectedOn.localeCompare(a.collectedOn)
}

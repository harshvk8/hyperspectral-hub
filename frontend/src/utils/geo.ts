import type { Coordinates, Position } from '@/types/observation'

const EARTH_RADIUS_KM = 6371
const KM_PER_DEGREE = 111.32

const toRadians = (degrees: number) => (degrees * Math.PI) / 180

interface Point {
  x: number
  y: number
}

/** Great-circle distance between two points (haversine). */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.lat - a.lat)
  const dLon = toRadians(b.lon - a.lon)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

/** Centre of a footprint. Assumes it does not cross the antimeridian. */
export function centerOf(footprint: readonly Position[]): Coordinates {
  const total = footprint.reduce(
    (sum, [lon, lat]) => ({ lat: sum.lat + lat, lon: sum.lon + lon }),
    { lat: 0, lon: 0 },
  )
  return { lat: total.lat / footprint.length, lon: total.lon / footprint.length }
}

/**
 * Corners of a width x height (km) rectangle around a point, rotated clockwise from north by
 * `headingDeg`. Satellite scenes are tilted like this because orbits are inclined.
 */
export function rectangleFootprint(
  center: Coordinates,
  widthKm: number,
  heightKm: number,
  headingDeg: number,
): Position[] {
  const heading = toRadians(headingDeg)
  const kmPerDegreeLon = KM_PER_DEGREE * Math.cos(toRadians(center.lat))
  const round = (n: number) => Math.round(n * 1e4) / 1e4

  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sy]) => {
    const dx = (sx * widthKm) / 2
    const dy = (sy * heightKm) / 2
    const east = dx * Math.cos(heading) + dy * Math.sin(heading)
    const north = -dx * Math.sin(heading) + dy * Math.cos(heading)
    return [round(center.lon + east / kmPerDegreeLon), round(center.lat + north / KM_PER_DEGREE)] as const
  })
}

/** Distance in km from a point to a footprint: 0 when the point is inside it. */
export function distanceToFootprintKm(point: Coordinates, footprint: readonly Position[]): number {
  // Work on a flat local map (km east and north of the point). That is accurate enough for the
  // few-hundred-km distances searched here, and keeps the maths simple.
  const kmPerDegreeLon = KM_PER_DEGREE * Math.cos(toRadians(point.lat))
  const corners: Point[] = footprint.map(([lon, lat]) => ({
    x: (((lon - point.lon + 540) % 360) - 180) * kmPerDegreeLon,
    y: (lat - point.lat) * KM_PER_DEGREE,
  }))

  if (containsOrigin(corners)) return 0

  let nearest = Infinity
  corners.forEach((corner, i) => {
    nearest = Math.min(nearest, distanceFromOriginToSegment(corner, corners[(i + 1) % corners.length]))
  })
  return nearest
}

/** Ray casting: is the origin inside the polygon? */
function containsOrigin(polygon: readonly Point[]): boolean {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i]
    const b = polygon[j]
    if ((a.y > 0) !== (b.y > 0) && ((b.x - a.x) * -a.y) / (b.y - a.y) + a.x > 0) {
      inside = !inside
    }
  }
  return inside
}

function distanceFromOriginToSegment(a: Point, b: Point): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const lengthSquared = dx * dx + dy * dy
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, -(a.x * dx + a.y * dy) / lengthSquared))
  return Math.hypot(a.x + t * dx, a.y + t * dy)
}

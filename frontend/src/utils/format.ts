import type { Coordinates } from '@/types/observation'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

/** Formats an ISO date (YYYY-MM-DD) without letting the local time zone shift it. */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`))
}

export function formatCoordinates({ lat, lon }: Coordinates): string {
  const latitude = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}`
  const longitude = `${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`
  return `${latitude}, ${longitude}`
}

export function formatDistance(km: number): string {
  return km < 0.5 ? 'Covers this point' : `${Math.round(km)} km away`
}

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

/** The UTC time of an ISO date and time, such as "22:33 UTC". */
export function formatUtcTime(isoDateTime: string): string {
  return `${new Date(isoDateTime).toISOString().slice(11, 16)} UTC`
}

/**
 * The approximate local solar time at a longitude, such as "14:41": noon is when the sun is
 * highest. It shifts by 4 minutes per degree of longitude, so it ignores time zones.
 */
export function formatSolarTime(isoDateTime: string, lon: number): string {
  const minutesPerDay = 24 * 60
  const date = new Date(isoDateTime)
  const utcMinutes = date.getUTCHours() * 60 + date.getUTCMinutes()
  const minutes = (((utcMinutes + Math.round(lon * 4)) % minutesPerDay) + minutesPerDay) % minutesPerDay
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}

/** A file size such as "1.88 GB" or "50 MB" (decimal units, as NASA lists them). */
export function formatBytes(bytes: number): string {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`
  if (bytes >= 1e6) return `${Math.round(bytes / 1e6)} MB`
  return `${Math.max(1, Math.round(bytes / 1e3))} kB`
}

export function formatDistance(km: number): string {
  return km < 0.5 ? 'Covers this point' : `${Math.round(km)} km away`
}

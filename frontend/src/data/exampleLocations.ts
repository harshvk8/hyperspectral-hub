export interface ExampleLocation {
  label: string
  lat: number
  lon: number
  radiusKm: number
}

/** One-click searches shown under the coordinate fields. */
export const EXAMPLE_LOCATIONS: readonly ExampleLocation[] = [
  { label: 'Cuprite, Nevada', lat: 37.52, lon: -117.23, radiusKm: 100 },
  { label: 'Po Valley, Italy', lat: 45.1, lon: 10.6, radiusKm: 150 },
  { label: 'Amazon, Brazil', lat: -3.1, lon: -60.0, radiusKm: 200 },
  { label: 'Atacama, Chile', lat: -23.8, lon: -69.2, radiusKm: 200 },
]

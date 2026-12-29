/** Colour used for each sensor in badges and on the map. */
export const SENSOR_COLORS = {
  EMIT: '#ea580c',
  'AVIRIS-NG': '#7c3aed',
  Hyperion: '#ca8a04',
  EnMAP: '#2563eb',
  PRISMA: '#db2777',
} as const

export type Sensor = keyof typeof SENSOR_COLORS

export const SENSORS = Object.keys(SENSOR_COLORS) as Sensor[]

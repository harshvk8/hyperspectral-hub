import type { Sensor } from '@/data/sensors'
import type { Observation } from '@/types/observation'
import { rectangleFootprint } from '@/utils/geo'

/**
 * Illustrative records, so the interface can be built before any archive is connected. The places,
 * dates and scenes are made up. The instrument properties (bands, wavelength range, pixel size)
 * follow the real sensors.
 */

interface Instrument {
  archive: string
  /** Typical pixel size in metres. Airborne sensors vary with flight height. */
  pixelSizeM: number
  bands: number
  wavelengthNm: readonly [min: number, max: number]
  /** Typical scene size on the ground, in km. */
  sceneKm: readonly [width: number, height: number]
  /** Typical scene direction, in degrees clockwise from north. */
  headingDeg: number
}

const INSTRUMENTS: Record<Sensor, Instrument> = {
  EMIT: {
    archive: 'NASA Earthdata',
    pixelSizeM: 60,
    bands: 285,
    wavelengthNm: [380, 2500],
    sceneKm: [75, 75],
    headingDeg: 40,
  },
  'AVIRIS-NG': {
    archive: 'NASA Earthdata',
    pixelSizeM: 5,
    bands: 425,
    wavelengthNm: [380, 2510],
    sceneKm: [4, 15],
    headingDeg: 25,
  },
  Hyperion: {
    archive: 'USGS EarthExplorer',
    pixelSizeM: 30,
    bands: 220,
    wavelengthNm: [357, 2576],
    sceneKm: [7.5, 100],
    headingDeg: -10,
  },
  EnMAP: {
    archive: 'EnMAP (DLR)',
    pixelSizeM: 30,
    bands: 246,
    wavelengthNm: [420, 2450],
    sceneKm: [30, 30],
    headingDeg: -10,
  },
  PRISMA: {
    archive: 'ASI PRISMA',
    pixelSizeM: 30,
    bands: 239,
    wavelengthNm: [400, 2500],
    sceneKm: [30, 30],
    headingDeg: -10,
  },
}

function sample(
  n: number,
  sensor: Sensor,
  place: string,
  collectedOn: string,
  lat: number,
  lon: number,
  pixelSizeM?: number,
): Observation {
  const instrument = INSTRUMENTS[sensor]
  const [width, height] = instrument.sceneKm

  return {
    id: `sample-${String(n).padStart(2, '0')}`,
    sensor,
    archive: instrument.archive,
    place,
    collectedOn,
    footprint: rectangleFootprint({ lat, lon }, width, height, instrument.headingDeg),
    pixelSizeM: pixelSizeM ?? instrument.pixelSizeM,
    bands: instrument.bands,
    wavelengthNm: instrument.wavelengthNm,
  }
}

export const SAMPLE_OBSERVATIONS: readonly Observation[] = [
  sample(1, 'EMIT', 'Cuprite, Nevada, USA', '2024-03-14', 37.52, -117.23),
  sample(2, 'AVIRIS-NG', 'Cuprite, Nevada, USA', '2019-06-05', 37.55, -117.2, 4),
  sample(3, 'Hyperion', 'Cuprite, Nevada, USA', '2005-08-24', 37.48, -117.25),
  sample(4, 'EMIT', 'Salton Sea, California, USA', '2023-09-02', 33.3, -115.8),
  sample(5, 'PRISMA', 'Central Valley, California, USA', '2022-07-18', 36.6, -120.0),
  sample(6, 'EnMAP', 'Iowa farmland, USA', '2024-07-21', 42.0, -93.6),
  sample(7, 'EMIT', 'Amazon basin near Manaus, Brazil', '2023-08-11', -3.1, -60.0),
  sample(8, 'EnMAP', 'Atacama Desert, Chile', '2023-11-05', -23.8, -69.2),
  sample(9, 'EMIT', 'Atacama Desert, Chile', '2024-05-03', -23.0, -68.5),
  sample(10, 'EMIT', 'Bodélé Depression, Chad', '2024-02-17', 17.2, 18.5),
  sample(11, 'PRISMA', 'Po Valley, Italy', '2020-06-26', 45.1, 10.6),
  sample(12, 'EMIT', 'Po Valley, Italy', '2023-07-30', 45.2, 10.1),
  sample(13, 'EnMAP', 'Bavaria, Germany', '2023-06-14', 48.2, 11.6),
  sample(14, 'PRISMA', 'Great Barrier Reef, Australia', '2021-10-09', -18.3, 147.7),
  sample(15, 'AVIRIS-NG', 'Gujarat, India', '2016-02-20', 23.0, 72.6, 8),
  sample(16, 'Hyperion', 'Okavango Delta, Botswana', '2007-05-12', -19.3, 22.9),
]

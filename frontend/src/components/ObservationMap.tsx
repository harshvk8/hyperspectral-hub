import 'leaflet/dist/leaflet.css'
import { latLng, latLngBounds, type LatLngTuple } from 'leaflet'
import { Fragment, useEffect } from 'react'
import {
  Circle,
  CircleMarker,
  MapContainer,
  Polygon,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import { SENSOR_COLORS } from '@/data/sensors'
import type { Coordinates, SearchResult } from '@/types/observation'
import { formatDate } from '@/utils/format'

const WORLD_CENTER: LatLngTuple = [15, 0]
const WORLD_ZOOM = 2
const SEARCH_COLOR = '#0f766e'

/**
 * A scene's outline as Leaflet points. Each corner's longitude is kept within 180° of the scene's
 * centre, so an outline that crosses the antimeridian (180°) is drawn as the small shape it is,
 * next to its centre marker, rather than stretched across the whole world.
 */
const toLatLngs = ({ footprint, center }: SearchResult): LatLngTuple[] =>
  footprint.map(([lon, lat]) => [lat, center.lon + ((((lon - center.lon) % 360) + 540) % 360) - 180])

interface ObservationMapProps {
  results: SearchResult[]
  location: Coordinates | null
  radiusKm: number
  selectedId: string | null
  onSelect: (id: string | null) => void
  onPickLocation: (location: Coordinates) => void
}

export function ObservationMap({
  results,
  location,
  radiusKm,
  selectedId,
  onSelect,
  onPickLocation,
}: ObservationMapProps) {
  const selected = results.find((result) => result.id === selectedId) ?? null

  return (
    <>
      <MapContainer
        center={WORLD_CENTER}
        zoom={WORLD_ZOOM}
        minZoom={2}
        maxBounds={[
          [-85, -180],
          [85, 180],
        ]}
        maxBoundsViscosity={1}
        className="absolute inset-0"
      >
        <TileLayer
          className="map-tiles"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <PickLocation onPick={onPickLocation} />
        <FitToSearch location={location} radiusKm={radiusKm} />
        <FitToSelection selected={selected} />

        {location && (
          <>
            <Circle
              center={[location.lat, location.lon]}
              radius={radiusKm * 1000}
              interactive={false}
              pathOptions={{
                color: SEARCH_COLOR,
                weight: 2,
                dashArray: '6 6',
                fillColor: SEARCH_COLOR,
                fillOpacity: 0.08,
              }}
            />
            <CircleMarker
              center={[location.lat, location.lon]}
              radius={5}
              interactive={false}
              pathOptions={{ color: '#ffffff', weight: 2, fillColor: SEARCH_COLOR, fillOpacity: 1 }}
            />
          </>
        )}

        {results.map((result) => {
          const color = SENSOR_COLORS[result.sensor]
          const isSelected = result.id === selectedId
          const select = () => onSelect(result.id)

          // Changing the key re-adds the layers, which draws the selected one on top.
          return (
            <Fragment key={`${result.id}-${isSelected ? 'selected' : 'idle'}`}>
              <Polygon
                positions={toLatLngs(result)}
                bubblingMouseEvents={false}
                eventHandlers={{ click: select }}
                pathOptions={{
                  color,
                  weight: isSelected ? 3 : 1.5,
                  fillColor: color,
                  fillOpacity: isSelected ? 0.3 : 0.12,
                }}
              />
              <CircleMarker
                center={[result.center.lat, result.center.lon]}
                radius={isSelected ? 8 : 5}
                bubblingMouseEvents={false}
                eventHandlers={{ click: select }}
                pathOptions={{ color: '#ffffff', weight: 1.5, fillColor: color, fillOpacity: 1 }}
              >
                <Tooltip direction="top" offset={[0, -6]}>
                  {result.place} · {result.sensor} · {formatDate(result.collectedOn)}
                </Tooltip>
              </CircleMarker>
            </Fragment>
          )
        })}
      </MapContainer>

      {!location && (
        <p className="pointer-events-none absolute top-3 left-1/2 z-[1100] -translate-x-1/2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-700 shadow-md">
          Click the map to search around a point
        </p>
      )}
    </>
  )
}

/** Clicking the map sets the search location. */
function PickLocation({ onPick }: { onPick: (location: Coordinates) => void }) {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng.wrap()
      onPick({ lat, lon: lng })
    },
  })
  return null
}

/** Zooms to the search circle when it changes, or back out to the world when it is cleared. */
function FitToSearch({ location, radiusKm }: { location: Coordinates | null; radiusKm: number }) {
  const map = useMap()
  const lat = location?.lat
  const lon = location?.lon

  useEffect(() => {
    if (lat === undefined || lon === undefined) {
      map.setView(WORLD_CENTER, WORLD_ZOOM)
      return
    }
    map.fitBounds(latLng(lat, lon).toBounds(radiusKm * 2000), { padding: [24, 24], maxZoom: 10 })
  }, [map, lat, lon, radiusKm])

  return null
}

/** Zooms to an observation's footprint when it is selected. */
function FitToSelection({ selected }: { selected: SearchResult | null }) {
  const map = useMap()
  const id = selected?.id

  useEffect(() => {
    if (!selected) return
    map.fitBounds(latLngBounds(toLatLngs(selected)), { padding: [48, 48], maxZoom: 9 })
    // Re-fit only when a different observation is selected, not when its data is refreshed.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [map, id])

  return null
}

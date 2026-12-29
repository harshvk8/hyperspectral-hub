import { useId, type ReactNode } from 'react'
import { PlaceSearch } from '@/components/PlaceSearch'
import type { ExampleLocation } from '@/data/exampleLocations'
import { EXAMPLE_LOCATIONS } from '@/data/exampleLocations'
import { SENSOR_COLORS, SENSORS } from '@/data/sensors'
import {
  MAX_RADIUS_KM,
  MIN_RADIUS_KM,
  RADIUS_STEP_KM,
  type SearchForm,
} from '@/hooks/useSearchForm'

const controlClass =
  'block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 ' +
  'placeholder:text-slate-400 focus-visible:outline-2 focus-visible:-outline-offset-1 ' +
  'focus-visible:outline-teal-600 aria-invalid:border-red-500 aria-invalid:outline-red-500 ' +
  'disabled:bg-slate-50 disabled:text-slate-400'

const focusRingClass =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600'

interface SearchPanelProps {
  form: SearchForm
  onPickExample: (example: ExampleLocation) => void
  onReset: () => void
  className?: string
}

export function SearchPanel({ form, onPickExample, onReset, className = '' }: SearchPanelProps) {
  const { values, errors, query, canReset, update, toggleSensor, setLocation } = form
  const radiusId = useId()
  const hasLocation = query.location !== null

  return (
    <section aria-labelledby="search-heading" className={`bg-white p-4 ${className}`}>
      <PlaceSearch
        location={query.location}
        onFound={(place) => setLocation(place.center, place.radiusKm)}
      />

      <h2 id="search-heading" className="mt-5 text-base font-semibold text-slate-900">
        Search observations
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Find what exists for a place, whichever archive holds it, described by one common set of
        features.
      </p>

      <form className="mt-5 space-y-5" noValidate onSubmit={(event) => event.preventDefault()}>
        <Section title="Location" hint="Or click anywhere on the map.">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Latitude" error={errors.lat}>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="37.52"
                value={values.lat}
                onChange={(event) => update('lat', event.target.value)}
                aria-invalid={errors.lat ? true : undefined}
                className={controlClass}
              />
            </Field>
            <Field label="Longitude" error={errors.lon}>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="-117.23"
                value={values.lon}
                onChange={(event) => update('lon', event.target.value)}
                aria-invalid={errors.lon ? true : undefined}
                className={controlClass}
              />
            </Field>
          </div>

          <div className="mt-3">
            <label
              htmlFor={radiusId}
              className="flex items-baseline justify-between text-sm font-medium text-slate-700"
            >
              <span>Search radius</span>
              <span className="font-normal text-slate-500">{values.radiusKm} km</span>
            </label>
            <input
              id={radiusId}
              type="range"
              min={MIN_RADIUS_KM}
              max={MAX_RADIUS_KM}
              step={RADIUS_STEP_KM}
              value={values.radiusKm}
              disabled={!hasLocation}
              onChange={(event) => update('radiusKm', Number(event.target.value))}
              className="mt-1 block w-full accent-teal-700 disabled:opacity-40"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500">Try</span>
            {EXAMPLE_LOCATIONS.map((example) => (
              <button
                key={example.label}
                type="button"
                onClick={() => onPickExample(example)}
                className={`rounded-full border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:border-teal-600 hover:text-teal-700 ${focusRingClass}`}
              >
                {example.label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Collection date">
          <div className="grid grid-cols-2 gap-3">
            <Field label="From">
              <input
                type="date"
                value={values.dateFrom}
                max={values.dateTo || undefined}
                onChange={(event) => update('dateFrom', event.target.value)}
                aria-invalid={errors.dates ? true : undefined}
                className={controlClass}
              />
            </Field>
            <Field label="To">
              <input
                type="date"
                value={values.dateTo}
                min={values.dateFrom || undefined}
                onChange={(event) => update('dateTo', event.target.value)}
                aria-invalid={errors.dates ? true : undefined}
                className={controlClass}
              />
            </Field>
          </div>
          {errors.dates && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors.dates}
            </p>
          )}
        </Section>

        <Section title="Sensor" hint="Select none to include every sensor.">
          <div className="flex flex-wrap gap-2">
            {SENSORS.map((sensor) => (
              <label key={sensor} className="cursor-pointer">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={values.sensors.includes(sensor)}
                  onChange={() => toggleSensor(sensor)}
                />
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 select-none hover:border-slate-400 peer-checked:border-slate-900 peer-checked:bg-slate-900 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-600">
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full ring-1 ring-white"
                    style={{ backgroundColor: SENSOR_COLORS[sensor] }}
                  />
                  {sensor}
                </span>
              </label>
            ))}
          </div>
        </Section>

        <div className="grid grid-cols-2 gap-3">
          <Section title="Spatial resolution">
            <select
              aria-label="Spatial resolution"
              value={values.maxPixelSizeM}
              onChange={(event) => update('maxPixelSizeM', event.target.value)}
              className={controlClass}
            >
              <option value="">Any</option>
              <option value="5">5 m or finer</option>
              <option value="10">10 m or finer</option>
              <option value="30">30 m or finer</option>
              <option value="60">60 m or finer</option>
            </select>
          </Section>
          <Section title="Spectral resolution">
            <select
              aria-label="Spectral resolution"
              value={values.minBands}
              onChange={(event) => update('minBands', event.target.value)}
              className={controlClass}
            >
              <option value="">Any</option>
              <option value="100">100+ bands</option>
              <option value="200">200+ bands</option>
              <option value="250">250+ bands</option>
              <option value="400">400+ bands</option>
            </select>
          </Section>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!canReset}
          className={`w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 ${focusRingClass}`}
        >
          Reset all filters
        </button>
      </form>
    </section>
  )
}

function Section({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
        {title}
      </legend>
      {children}
      {hint && <p className="mt-2 text-xs text-slate-500">{hint}</p>}
    </fieldset>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {error && (
        <span role="alert" className="mt-1 block text-xs text-red-600">
          {error}
        </span>
      )}
    </label>
  )
}

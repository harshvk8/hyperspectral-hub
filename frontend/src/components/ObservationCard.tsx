import { Fragment, useEffect, useRef, type ReactNode } from 'react'
import { SensorBadge } from '@/components/SensorBadge'
import type { SearchResult } from '@/types/observation'
import { formatCoordinates, formatDate, formatDistance } from '@/utils/format'

interface ObservationCardProps {
  result: SearchResult
  selected: boolean
  onToggle: () => void
}

export function ObservationCard({ result, selected, onToggle }: ObservationCardProps) {
  const item = useRef<HTMLLIElement>(null)

  // Bring the card into view when it was selected from the map.
  useEffect(() => {
    if (selected) item.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selected])

  return (
    <li
      ref={item}
      className={`rounded-lg border bg-white shadow-xs ${
        selected ? 'border-teal-600 ring-1 ring-teal-600' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <button
        type="button"
        aria-expanded={selected}
        onClick={onToggle}
        className="block w-full rounded-lg p-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-600"
      >
        <span className="flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-slate-900">
              {result.place}
            </span>
            <span className="block text-xs text-slate-500">{result.archive}</span>
          </span>
          <time dateTime={result.collectedOn} className="shrink-0 text-xs text-slate-600">
            {formatDate(result.collectedOn)}
          </time>
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-1.5">
          <SensorBadge sensor={result.sensor} />
          <Chip>{result.pixelSizeM} m pixels</Chip>
          <Chip>{result.bands} bands</Chip>
          {result.distanceKm !== null && <Chip>{formatDistance(result.distanceKm)}</Chip>}
        </span>
      </button>
      {selected && <Details result={result} />}
    </li>
  )
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{children}</span>
  )
}

/** The five common features, plus where the data lives, and a slot for the preview. */
function Details({ result }: { result: SearchResult }) {
  const [minNm, maxNm] = result.wavelengthNm
  const rows: [label: string, value: string][] = [
    ['Location', formatCoordinates(result.center)],
    ['Collected', formatDate(result.collectedOn)],
    ['Sensor', result.sensor],
    ['Spatial resolution', `${result.pixelSizeM} m per pixel`],
    ['Spectral resolution', `${result.bands} bands, ${minNm}–${maxNm} nm`],
    ['Archive', result.archive],
  ]

  return (
    <div className="border-t border-slate-200 p-3">
      <div className="grid aspect-video place-items-center rounded-md bg-linear-to-br from-slate-100 to-slate-200 text-center">
        <div className="text-xs text-slate-500">
          <ImageIcon />
          <p className="mt-1">Preview not available yet</p>
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {rows.map(([label, value]) => (
          <Fragment key={label}>
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-slate-900">{value}</dd>
          </Fragment>
        ))}
      </dl>
    </div>
  )
}

function ImageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mx-auto size-6"
    >
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="m3 17 5-5 4 4 3-3 6 6" />
    </svg>
  )
}

import { Fragment, useEffect, useRef, type ReactNode } from 'react'
import { ScenePreview } from '@/components/ScenePreview'
import { SensorBadge } from '@/components/SensorBadge'
import type { DataFile, SearchResult } from '@/types/observation'
import {
  formatBytes,
  formatCoordinates,
  formatDate,
  formatDistance,
  formatSolarTime,
  formatUtcTime,
} from '@/utils/format'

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
          <Chip title={result.pixelSizeApproximate ? APPROXIMATE_PIXEL_SIZE_NOTE : undefined}>
            {result.pixelSizeApproximate ? '~' : ''}
            {result.pixelSizeM} m pixels
          </Chip>
          <Chip>{result.bands} bands</Chip>
          {result.cloudCoverPercent !== null && (
            <Chip>{Math.round(result.cloudCoverPercent)}% cloud</Chip>
          )}
          {result.distanceKm !== null && <Chip>{formatDistance(result.distanceKm)}</Chip>}
        </span>
      </button>
      {selected && <Details result={result} />}
    </li>
  )
}

const APPROXIMATE_PIXEL_SIZE_NOTE =
  'A typical value for this sensor, not this scene\u2019s own: its true pixel size varies by flight.'

function Chip({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <span
      title={title}
      className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
    >
      {children}
    </span>
  )
}

/**
 * The scene's preview image, the five common features and where the data lives, then the
 * conditions it was taken in, when the archive gives them.
 */
function Details({ result }: { result: SearchResult }) {
  const [minNm, maxNm] = result.wavelengthNm
  const rows: [label: string, value: string][] = [
    ['Location', formatCoordinates(result.center)],
    ['Collected', formatDate(result.collectedOn)],
    ['Sensor', result.sensor],
    [
      'Spatial resolution',
      result.pixelSizeApproximate
        ? `about ${result.pixelSizeM} m per pixel (typical for ${result.sensor}; varies by flight)`
        : `${result.pixelSizeM} m per pixel`,
    ],
    ['Spectral resolution', `${result.bands} bands, ${minNm}–${maxNm} nm`],
    ['Archive', result.archive],
  ]
  if (result.collectedAt) {
    const solarTime = formatSolarTime(result.collectedAt, result.center.lon)
    rows.push(['Time', `${formatUtcTime(result.collectedAt)} (about ${solarTime} local sun time)`])
  }
  if (result.cloudCoverPercent !== null) {
    const percent = Math.round(result.cloudCoverPercent)
    rows.push(['Cloud cover', `${percent}% of the scene, by the archive's estimate`])
  }
  if (result.solarZenithDeg !== null) {
    rows.push(['Sun height', `${Math.round(90 - result.solarZenithDeg)}° above the horizon`])
  }

  return (
    <div className="border-t border-slate-200 p-3">
      <ScenePreview
        url={result.previewUrl}
        alt={`Preview image of the ${result.sensor} scene at ${result.place}, ${formatDate(result.collectedOn)}`}
      />
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {rows.map(([label, value]) => (
          <Fragment key={label}>
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-slate-900">{value}</dd>
          </Fragment>
        ))}
      </dl>
      {result.files.length > 0 && <Downloads files={result.files} archive={result.archive} />}
      {result.datasetUrl && (
        <a
          href={result.datasetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-sm text-teal-700 underline underline-offset-2 hover:text-teal-900"
        >
          About this dataset<span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </div>
  )
}

/** Links to the scene's data files at the archive, which asks each user to log in. */
function Downloads({ files, archive }: { files: readonly DataFile[]; archive: string }) {
  return (
    <section className="mt-4 border-t border-slate-200 pt-3">
      <h3 className="text-sm font-semibold text-slate-900">Download from {archive}</h3>
      <p className="mt-1 text-xs text-slate-500">
        You'll be asked to log in with a free NASA Earthdata account. The files are large.
      </p>
      <ul className="mt-2 space-y-1.5">
        {files.map((file) => (
          <li key={file.url}>
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-baseline justify-between gap-3 rounded-md border border-slate-200 px-2.5 py-1.5 text-sm hover:border-teal-600 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-teal-600"
            >
              <span className="min-w-0">
                <span className="block text-teal-800">{file.label}</span>
                <span className="block truncate text-xs text-slate-500">{file.name}</span>
              </span>
              {file.sizeBytes !== null && (
                <span className="shrink-0 text-xs text-slate-600">{formatBytes(file.sizeBytes)}</span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

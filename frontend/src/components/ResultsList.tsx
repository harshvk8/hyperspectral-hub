import { ObservationCard } from '@/components/ObservationCard'
import type { SearchResult } from '@/types/observation'

interface ResultsListProps {
  results: SearchResult[]
  status: 'loading' | 'ready' | 'error'
  error: string | null
  hasLocation: boolean
  selectedId: string | null
  onSelect: (id: string | null) => void
  canReset: boolean
  onReset: () => void
  className?: string
}

export function ResultsList({
  results,
  status,
  error,
  hasLocation,
  selectedId,
  onSelect,
  canReset,
  onReset,
  className = '',
}: ResultsListProps) {
  const count = results.length
  const summary =
    status === 'loading' && count === 0
      ? 'Searching…'
      : `${count} ${count === 1 ? 'observation' : 'observations'}, ${
          hasLocation ? 'closest first' : 'newest first'
        }`

  return (
    <section aria-labelledby="results-heading" className={`bg-slate-50 ${className}`}>
      <div className="p-4 pb-3">
        <h2 id="results-heading" className="text-base font-semibold text-slate-900">
          Results
        </h2>
        <p aria-live="polite" className="mt-0.5 text-sm text-slate-600">
          {summary}
        </p>
        {/* 100 is MAX_RESULTS in backend/app/search.py. */}
        <p className="mt-2 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">
          Only NASA's EMIT and AVIRIS-NG scenes for now. A search shows at most the 100 newest.
        </p>
      </div>

      {status === 'error' && (
        <p role="alert" className="mx-3 mb-3 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error ?? 'The search failed.'}
        </p>
      )}

      {status === 'ready' && count === 0 && (
        <div className="mx-3 mb-3 rounded-lg border border-dashed border-slate-300 bg-white p-5 text-center">
          <p className="text-sm font-medium text-slate-900">No observations match</p>
          <p className="mt-1 text-sm text-slate-600">
            Try a larger radius, a wider date range, or fewer filters.
          </p>
          {canReset && (
            <button
              type="button"
              onClick={onReset}
              className="mt-3 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              Reset all filters
            </button>
          )}
        </div>
      )}

      <ul className="space-y-2 px-3 pb-4">
        {results.map((result) => (
          <ObservationCard
            key={result.id}
            result={result}
            selected={result.id === selectedId}
            onToggle={() => onSelect(result.id === selectedId ? null : result.id)}
          />
        ))}
      </ul>
    </section>
  )
}

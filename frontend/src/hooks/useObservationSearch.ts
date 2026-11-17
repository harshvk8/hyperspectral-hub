import { useEffect, useState } from 'react'
import { searchObservations } from '@/services/observations'
import type { SearchQuery, SearchResult } from '@/types/observation'

interface SearchState {
  status: 'loading' | 'ready' | 'error'
  results: SearchResult[]
  error: string | null
}

/** What the last finished search produced, and the query it answered. */
interface Outcome {
  query: SearchQuery
  results: SearchResult[]
  error: string | null
}

const NO_RESULTS: SearchResult[] = []

/**
 * Runs the search whenever the query changes. While a new search is running, the previous results
 * stay on screen. "Loading" is worked out by comparing queries, so no state is set inside the effect.
 */
export function useObservationSearch(query: SearchQuery): SearchState {
  const [outcome, setOutcome] = useState<Outcome | null>(null)

  useEffect(() => {
    let cancelled = false

    searchObservations(query).then(
      (results) => {
        if (!cancelled) setOutcome({ query, results, error: null })
      },
      (error: unknown) => {
        if (cancelled) return
        const message = error instanceof Error ? error.message : 'The search failed.'
        setOutcome((previous) => ({ query, results: previous?.results ?? NO_RESULTS, error: message }))
      },
    )

    return () => {
      cancelled = true
    }
  }, [query])

  const results = outcome?.results ?? NO_RESULTS
  if (outcome === null || outcome.query !== query) return { status: 'loading', results, error: null }
  return { status: outcome.error === null ? 'ready' : 'error', results, error: outcome.error }
}

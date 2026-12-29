import { useEffect, useState } from 'react'
import { searchObservations } from '@/services/observations'
import type { SearchQuery, SearchResult } from '@/types/observation'

interface SearchState {
  status: 'loading' | 'ready' | 'error'
  results: SearchResult[]
  error: string | null
}

/** What the last finished search produced, and the query it answered (as JSON). */
interface Outcome {
  queryKey: string
  results: SearchResult[]
  error: string | null
}

const NO_RESULTS: SearchResult[] = []

/**
 * How long the query must stay the same before it is sent. Typing coordinates or dragging the
 * radius slider changes it many times a second, and every search asks NASA's catalogue twice.
 */
const SEARCH_DELAY_MS = 400

/**
 * Runs the search whenever the query changes. While a new search is running, the previous results
 * stay on screen. "Loading" is worked out by comparing queries, so no state is set inside the effect.
 */
export function useObservationSearch(query: SearchQuery): SearchState {
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  // Compared by content: the form builds a new query object on every keystroke, even when the
  // query itself hasn't changed.
  const queryKey = JSON.stringify(query)

  useEffect(() => {
    const request = new AbortController()
    const timer = setTimeout(() => {
      searchObservations(JSON.parse(queryKey) as SearchQuery, request.signal).then(
        (results) => {
          if (!request.signal.aborted) setOutcome({ queryKey, results, error: null })
        },
        (error: unknown) => {
          if (request.signal.aborted) return
          const message = error instanceof Error ? error.message : 'The search failed.'
          setOutcome((previous) => ({
            queryKey,
            results: previous?.results ?? NO_RESULTS,
            error: message,
          }))
        },
      )
    }, SEARCH_DELAY_MS)

    return () => {
      clearTimeout(timer)
      request.abort()
    }
  }, [queryKey])

  const results = outcome?.results ?? NO_RESULTS
  if (outcome === null || outcome.queryKey !== queryKey) {
    return { status: 'loading', results, error: null }
  }
  return { status: outcome.error === null ? 'ready' : 'error', results, error: outcome.error }
}

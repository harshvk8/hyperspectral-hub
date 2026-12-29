import type { SearchQuery, SearchResult } from '@/types/observation'

const UNREACHABLE = "Couldn't reach the search server. Check that the backend is running, then reload the page."

/**
 * Finds the observations that match a query, by asking the Python backend (backend/), which searches
 * NASA's EMIT scenes. The signature is the contract the rest of the interface relies on.
 *
 * In development, Vite passes requests for /api on to the backend (see vite.config.ts).
 */
export async function searchObservations(
  query: SearchQuery,
  signal?: AbortSignal,
): Promise<SearchResult[]> {
  let response: Response
  try {
    response = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(query),
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error(UNREACHABLE)
  }

  if (!response.ok) throw new Error(await errorMessage(response))
  return (await response.json()) as SearchResult[]
}

/** The backend's own message when it sends one (FastAPI puts it in "detail"), or a general one. */
async function errorMessage(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null)
  if (typeof body === 'object' && body !== null && 'detail' in body && typeof body.detail === 'string') {
    return body.detail
  }
  return `${UNREACHABLE} (HTTP ${response.status})`
}

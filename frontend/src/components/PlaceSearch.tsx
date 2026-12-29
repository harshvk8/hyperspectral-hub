import { useId, useState, type FormEvent } from 'react'
import { findPlace, type Place } from '@/services/places'
import type { Coordinates } from '@/types/observation'

interface PlaceSearchProps {
  /** Where the search is centred now. Once it moves away from the found place, its name hides. */
  location: Coordinates | null
  onFound: (place: Place) => void
}

type Status =
  | { kind: 'idle' }
  | { kind: 'searching' }
  | { kind: 'found'; place: Place }
  | { kind: 'not-found'; query: string }
  | { kind: 'failed' }

/** A Google Maps-style search bar for place names. It searches when you press Enter. */
export function PlaceSearch({ location, onFound }: PlaceSearchProps) {
  const [text, setText] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const messageId = useId()
  const searching = status.kind === 'searching'
  const message = messageFor(status, location)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = text.trim()
    if (query === '' || searching) return
    setStatus({ kind: 'searching' })
    try {
      const place = await findPlace(query)
      if (place) {
        setStatus({ kind: 'found', place })
        onFound(place)
      } else {
        setStatus({ kind: 'not-found', query })
      }
    } catch {
      setStatus({ kind: 'failed' })
    }
  }

  return (
    <form role="search" aria-label="Place search" onSubmit={handleSubmit}>
      <div className="relative">
        <input
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Search a place, e.g. Salton Sea"
          aria-label="Search for a place"
          aria-describedby={messageId}
          className="block w-full rounded-full border border-slate-300 bg-white py-2.5 pr-12 pl-4 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-teal-600"
        />
        <button
          type="submit"
          aria-label="Search"
          disabled={searching}
          className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-600 disabled:cursor-wait"
        >
          {searching ? <Spinner /> : <MagnifierIcon />}
        </button>
      </div>
      <p
        id={messageId}
        aria-live="polite"
        className={
          message
            ? `mt-1.5 px-4 text-xs ${status.kind === 'failed' ? 'text-red-600' : 'text-slate-600'}`
            : ''
        }
      >
        {message}
      </p>
    </form>
  )
}

function messageFor(status: Status, location: Coordinates | null): string {
  switch (status.kind) {
    case 'idle':
      return ''
    case 'searching':
      return 'Searching…'
    case 'found':
      // After a map click, typed coordinates or a reset, the search is no longer around this place.
      return location !== null && isSamePoint(location, status.place.center)
        ? `Found: ${status.place.name}`
        : ''
    case 'not-found':
      return `No place found for “${status.query}”. Try adding a region or country.`
    case 'failed':
      return "Place search isn't available right now. You can still type coordinates or click the map."
  }
}

/** The form keeps coordinates to 4 decimals, so compare with that tolerance. */
function isSamePoint(a: Coordinates, b: Coordinates): boolean {
  return Math.abs(a.lat - b.lat) < 1e-4 && Math.abs(a.lon - b.lon) < 1e-4
}

function MagnifierIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      aria-hidden="true"
      className="size-5"
    >
      <circle cx="8.5" cy="8.5" r="5.25" />
      <path d="M12.5 12.5 17 17" />
    </svg>
  )
}

function Spinner() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      aria-hidden="true"
      className="size-5 animate-spin"
    >
      <circle cx="10" cy="10" r="7" className="opacity-25" />
      <path d="M17 10a7 7 0 0 0-7-7" />
    </svg>
  )
}

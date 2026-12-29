import { useState } from 'react'
import { AppHeader } from '@/components/AppHeader'
import { ObservationMap } from '@/components/ObservationMap'
import { ResultsList } from '@/components/ResultsList'
import { SearchPanel } from '@/components/SearchPanel'
import type { ExampleLocation } from '@/data/exampleLocations'
import { useObservationSearch } from '@/hooks/useObservationSearch'
import { useSearchForm } from '@/hooks/useSearchForm'

/**
 * The main screen: filters on the left, matching observations in the middle, and a map on the
 * right. Below the `xl` breakpoint the three stack, with the map between filters and results.
 * Above it, the map always fills the rest of the width; the two side columns widen a little past
 * about 1920px so they don't look stranded on a large or fullscreen display, but stop widening
 * well before the map would be crowded out.
 */
export function HomePage() {
  const form = useSearchForm()
  const { status, results, error } = useObservationSearch(form.query)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // A filter can remove the selected observation from the results.
  const activeId = results.some((result) => result.id === selectedId) ? selectedId : null

  const pickExample = ({ lat, lon, radiusKm }: ExampleLocation) =>
    form.setLocation({ lat, lon }, radiusKm)

  const reset = () => {
    form.reset()
    setSelectedId(null)
  }

  return (
    <div className="flex min-h-svh flex-col xl:h-svh">
      <AppHeader />
      <main className="grid flex-1 grid-cols-1 xl:min-h-0 xl:grid-cols-[clamp(22rem,18vw,30rem)_clamp(24rem,20vw,34rem)_minmax(0,1fr)] xl:grid-rows-[minmax(0,1fr)]">
        <SearchPanel
          form={form}
          onPickExample={pickExample}
          onReset={reset}
          className="border-b border-slate-200 xl:overflow-y-auto xl:border-r xl:border-b-0"
        />
        <ResultsList
          results={results}
          status={status}
          error={error}
          hasLocation={form.query.location !== null}
          selectedId={activeId}
          onSelect={setSelectedId}
          canReset={form.canReset}
          onReset={reset}
          className="order-3 border-t border-slate-200 xl:order-none xl:overflow-y-auto xl:border-t-0 xl:border-r"
        />
        <section
          aria-label="Map"
          className="relative isolate order-2 h-[28rem] xl:order-none xl:h-auto"
        >
          <ObservationMap
            results={results}
            location={form.query.location}
            radiusKm={form.query.radiusKm}
            selectedId={activeId}
            onSelect={setSelectedId}
            onPickLocation={form.setLocation}
          />
        </section>
      </main>
    </div>
  )
}

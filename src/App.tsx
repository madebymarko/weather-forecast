import { useCallback, useEffect, useRef, useState } from 'react'
import { PRESET_CITIES } from './config/cities'
import { CityCard } from './components/CityCard'
import { DetailPanel } from './components/DetailPanel'
import { SearchBar } from './components/SearchBar'
import { GeolocateButton } from './components/GeolocateButton'
import type { Location } from './types/weather'

/**
 * App layout:
 *  - header with title, location search, and the geolocate button
 *  - detail panel (hourly/daily/weekly tabs) for the selected location
 *  - responsive grid of preset city cards; clicking one selects it
 *
 * Selecting a search result or detecting the browser's position flows through
 * the same `select` handler as clicking a preset card, so every location gets
 * the identical detail view.
 */
function App() {
  const [selected, setSelected] = useState<Location | null>(null)
  const detailRef = useRef<HTMLDivElement>(null)

  const select = useCallback((location: Location) => {
    setSelected(location)
  }, [])

  // Bring the detail panel into view when a new location is chosen — on
  // mobile the grid can push it well off-screen.
  useEffect(() => {
    if (selected) detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [selected])

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <header className="mb-8 flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-50">Weather Forecast</h1>
            <p className="mt-1 text-sm text-slate-400">
              Live conditions and 14-day outlooks, powered by the free{' '}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 hover:underline"
              >
                Open-Meteo API
              </a>{' '}
              — no API key required.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SearchBar onSelect={select} />
            <GeolocateButton onSelect={select} />
          </div>
        </header>

        {selected && (
          <div ref={detailRef} className="mb-8 scroll-mt-6">
            <DetailPanel location={selected} onClose={() => setSelected(null)} />
          </div>
        )}

        <main>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-400">
            Preset cities
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRESET_CITIES.map((city) => (
              <CityCard
                key={city.id}
                location={city}
                selected={selected?.id === city.id}
                onSelect={select}
              />
            ))}
          </div>
        </main>

        <footer className="mt-10 text-center text-xs text-slate-500">
          Weather data by Open-Meteo.com (CC BY 4.0) · Times shown in each location's own timezone
        </footer>
      </div>
    </div>
  )
}

export default App

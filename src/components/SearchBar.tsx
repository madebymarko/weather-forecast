import { useEffect, useRef, useState } from 'react'
import { useGeocoding } from '../hooks/useGeocoding'
import type { GeocodingResult, Location } from '../types/weather'

interface SearchBarProps {
  onSelect: (location: Location) => void
}

/** Convert a geocoder match into the app-wide Location shape. */
function toLocation(result: GeocodingResult): Location {
  return {
    id: `geocoded-${result.id}`,
    name: result.name,
    country: result.country ?? '',
    admin1: result.admin1,
    latitude: result.latitude,
    longitude: result.longitude,
  }
}

/**
 * Location search with autocomplete. The debouncing and request cancellation
 * live in useGeocoding — this component only owns UI concerns: the input
 * value, whether the dropdown is open, and keyboard navigation.
 */
export function SearchBar({ onSelect }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const { results, loading, error } = useGeocoding(query)

  // Close the dropdown when clicking anywhere outside the component.
  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  function select(result: GeocodingResult) {
    onSelect(toLocation(result))
    setQuery('')
    setOpen(false)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || results.length === 0) {
      if (event.key === 'Escape') setOpen(false)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlighted((i) => (i + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlighted((i) => (i - 1 + results.length) % results.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      select(results[highlighted])
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  const showDropdown = open && query.trim().length >= 2

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setHighlighted(0)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Search any city or town…"
        aria-label="Search for a location"
        className="w-full rounded-full border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm text-slate-100
          placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
      />

      {showDropdown && (
        <ul className="absolute top-full z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 shadow-xl shadow-black/40">
          {loading && <li className="px-4 py-3 text-sm text-slate-400">Searching…</li>}
          {error && <li className="px-4 py-3 text-sm text-red-300">Search failed: {error}</li>}
          {!loading && !error && results.length === 0 && (
            <li className="px-4 py-3 text-sm text-slate-400">No places found for “{query.trim()}”.</li>
          )}
          {!loading &&
            !error &&
            results.map((result, i) => (
              <li key={result.id}>
                <button
                  type="button"
                  onClick={() => select(result)}
                  onMouseEnter={() => setHighlighted(i)}
                  className={`flex w-full items-baseline justify-between gap-3 px-4 py-2.5 text-left text-sm
                    ${i === highlighted ? 'bg-sky-500/20 text-slate-100' : 'text-slate-200'}`}
                >
                  <span className="font-medium">{result.name}</span>
                  <span className="truncate text-xs text-slate-400">
                    {[result.admin1, result.country].filter(Boolean).join(', ')}
                  </span>
                </button>
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}

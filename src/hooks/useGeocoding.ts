import { useEffect, useState } from 'react'
import { searchLocations } from '../api/openMeteo'
import type { GeocodingResult } from '../types/weather'

export interface UseGeocodingResult {
  results: GeocodingResult[]
  loading: boolean
  error: string | null
}

/** Wait this long after the last keystroke before hitting the API. */
const DEBOUNCE_MS = 300

/** Don't query for a single character — too noisy to be useful. */
const MIN_QUERY_LENGTH = 2

/**
 * useGeocoding — debounced place-name search for the autocomplete dropdown.
 *
 * The debounce and the fetch share one effect: every keystroke re-runs the
 * effect, and the cleanup from the PREVIOUS run both cancels the pending
 * timer (classic debounce) and aborts any request already in flight. That
 * guarantees at most one request is active and stale responses can never
 * appear after a newer query's results.
 */
export function useGeocoding(query: string): UseGeocodingResult {
  const [results, setResults] = useState<GeocodingResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setResults([])
      setLoading(false)
      setError(null)
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const timer = setTimeout(() => {
      searchLocations(trimmed, controller.signal)
        .then((matches) => {
          setResults(matches)
          setLoading(false)
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return
          setError(err instanceof Error ? err.message : 'Search failed.')
          setLoading(false)
        })
    }, DEBOUNCE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  return { results, loading, error }
}

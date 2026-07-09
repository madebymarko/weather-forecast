import { useEffect, useState } from 'react'
import { fetchForecast, getCachedForecast } from '../api/openMeteo'
import type { ForecastResponse } from '../types/weather'

export interface UseWeatherResult {
  data: ForecastResponse | null
  loading: boolean
  error: string | null
}

/**
 * useWeather — load the full forecast for a pair of coordinates.
 *
 * - Serves instantly from the module-level cache in the API layer when the
 *   location was already loaded this session (no spinner, no refetch).
 * - Aborts the in-flight request if the coordinates change or the component
 *   unmounts, so a slow response can never overwrite a newer location's data.
 */
export function useWeather(latitude: number, longitude: number): UseWeatherResult {
  // Lazy initializer: if the forecast is already cached we can render it on
  // the very first paint instead of starting in a loading state.
  const [data, setData] = useState<ForecastResponse | null>(
    () => getCachedForecast(latitude, longitude) ?? null,
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const cached = getCachedForecast(latitude, longitude)
    if (cached) {
      setData(cached)
      setError(null)
      return
    }

    const controller = new AbortController()
    setData(null)
    setLoading(true)
    setError(null)

    fetchForecast(latitude, longitude, controller.signal)
      .then((forecast) => {
        setData(forecast)
        setLoading(false)
      })
      .catch((err: unknown) => {
        // An abort is not a real failure — it means this effect was cleaned
        // up (new coords or unmount), so we must not touch state at all.
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError(err instanceof Error ? err.message : 'Failed to load weather data.')
        setLoading(false)
      })

    return () => controller.abort()
  }, [latitude, longitude])

  return { data, loading, error }
}

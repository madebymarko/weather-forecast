import { useCallback, useState } from 'react'

export interface Coordinates {
  latitude: number
  longitude: number
}

export type GeolocationStatus = 'idle' | 'locating' | 'success' | 'error'

export interface UseGeolocationResult {
  status: GeolocationStatus
  coords: Coordinates | null
  error: string | null
  /** Kick off a (re-)detection. Safe to call repeatedly. */
  locate: () => void
}

/**
 * useGeolocation — wrap the callback-based browser Geolocation API in React
 * state, with every failure path mapped to a human-readable message:
 *
 *   - browser has no geolocation support at all
 *   - PERMISSION_DENIED  (user clicked "Block", or the page isn't on
 *     HTTPS/localhost — browsers refuse geolocation on insecure origins)
 *   - POSITION_UNAVAILABLE
 *   - TIMEOUT (we set an explicit 10 s budget below)
 */
export function useGeolocation(): UseGeolocationResult {
  const [status, setStatus] = useState<GeolocationStatus>('idle')
  const [coords, setCoords] = useState<Coordinates | null>(null)
  const [error, setError] = useState<string | null>(null)

  const locate = useCallback(() => {
    // Feature-detect first: navigator.geolocation is undefined in some
    // embedded webviews and very old browsers.
    if (!('geolocation' in navigator)) {
      setStatus('error')
      setError("Your browser doesn't support geolocation.")
      return
    }

    setStatus('locating')
    setError(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setStatus('success')
      },
      (err) => {
        setStatus('error')
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError(
              'Location permission was denied. Allow location access for this site in your browser settings, then try again.',
            )
            break
          case err.POSITION_UNAVAILABLE:
            setError('Your position is currently unavailable. Try again in a moment.')
            break
          case err.TIMEOUT:
            setError('Timed out while detecting your location. Try again.')
            break
          default:
            setError('Could not determine your location.')
        }
      },
      // Coarse accuracy is plenty for weather; cap the wait at 10 s and
      // accept a cached fix up to a minute old for a snappier response.
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 },
    )
  }, [])

  return { status, coords, error, locate }
}

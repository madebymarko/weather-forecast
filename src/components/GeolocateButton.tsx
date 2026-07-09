import { useEffect, useRef } from 'react'
import { useGeolocation } from '../hooks/useGeolocation'
import type { Location } from '../types/weather'

interface GeolocateButtonProps {
  onSelect: (location: Location) => void
}

/**
 * "Detect my location" button. On success the coordinates become a Location
 * titled "My location" — the Open-Meteo Geocoding API cannot reverse-geocode
 * (see the note in src/api/openMeteo.ts), so we show the raw coordinates as
 * the subtitle instead of a resolved place name. The local time and timezone
 * still resolve correctly from the forecast response.
 *
 * Requires a secure context (HTTPS or localhost) — browsers block
 * geolocation on plain HTTP, which surfaces here as PERMISSION_DENIED.
 */
export function GeolocateButton({ onSelect }: GeolocateButtonProps) {
  const { status, coords, error, locate } = useGeolocation()

  // Push the result up exactly once per successful fix.
  const lastReported = useRef<string | null>(null)
  useEffect(() => {
    if (status !== 'success' || !coords) return
    const key = `${coords.latitude},${coords.longitude}`
    if (lastReported.current === key) return
    lastReported.current = key

    onSelect({
      id: `geolocation-${key}`,
      name: 'My location',
      country: '',
      admin1: `${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)}`,
      latitude: coords.latitude,
      longitude: coords.longitude,
    })
  }, [status, coords, onSelect])

  const locating = status === 'locating'

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={locate}
        disabled={locating}
        className="flex items-center gap-2 rounded-full bg-sky-500 px-4 py-2.5 text-sm font-medium text-white
          transition hover:bg-sky-400 disabled:cursor-wait disabled:opacity-70"
      >
        {locating ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Locating…
          </>
        ) : (
          <>📍 Detect my location</>
        )}
      </button>

      {status === 'error' && error && (
        <p
          role="alert"
          className="absolute right-0 top-full z-20 mt-2 w-72 rounded-xl border border-red-500/40 bg-slate-900 p-3 text-sm text-red-300 shadow-xl shadow-black/40"
        >
          {error}
        </p>
      )}
    </div>
  )
}

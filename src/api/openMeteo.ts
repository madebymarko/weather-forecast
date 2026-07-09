/**
 * openMeteo.ts — the app's entire API layer.
 *
 * Everything that talks to the network lives in this one module so the rest
 * of the app (hooks, components) never builds a URL or calls fetch() itself.
 * Open-Meteo is free and requires NO API key, which makes it ideal for
 * practicing REST consumption:
 *
 *   Forecast:  https://api.open-meteo.com/v1/forecast
 *   Geocoding: https://geocoding-api.open-meteo.com/v1/search
 *
 * Patterns demonstrated here:
 *   1. Building query strings safely with URLSearchParams (handles encoding).
 *   2. Checking `response.ok` — fetch() only rejects on NETWORK failure, not
 *      on HTTP error statuses like 400/429/500, so we must throw ourselves.
 *   3. Handling API-level errors: Open-Meteo can return HTTP 200 with a JSON
 *      body of `{ "error": true, "reason": "..." }` for bad parameters.
 *   4. Cancellation via AbortSignal so stale requests (e.g. an outdated
 *      search keystroke) can be discarded by the caller.
 *   5. A simple in-memory cache so a location's forecast is fetched once per
 *      session instead of on every card click / re-render.
 */

import type { ForecastResponse, GeocodingResponse, GeocodingResult } from '../types/weather'

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'

/**
 * Shared fetch helper: performs the request, verifies the HTTP status,
 * parses JSON, and surfaces Open-Meteo's in-body error format.
 */
async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new Error(`Request failed with HTTP ${response.status} ${response.statusText}`)
  }

  const body = (await response.json()) as T & { error?: boolean; reason?: string }

  // Open-Meteo signals bad parameters inside the JSON body.
  if (body && typeof body === 'object' && 'error' in body && body.error) {
    throw new Error(body.reason ?? 'The weather API rejected the request.')
  }

  return body
}

/* ------------------------------------------------------------------ */
/* Forecast                                                            */
/* ------------------------------------------------------------------ */

/**
 * In-memory forecast cache keyed by rounded coordinates. A location that has
 * already been loaded this session is served from here — no refetch when the
 * user clicks back and forth between cities. (Weather changes slowly enough
 * that a session-lifetime cache is fine for this app.)
 */
const forecastCache = new Map<string, ForecastResponse>()

/** Coordinates rounded to ~11 m so float noise can't split cache entries. */
function cacheKey(latitude: number, longitude: number): string {
  return `${latitude.toFixed(4)},${longitude.toFixed(4)}`
}

/** Synchronous cache probe — lets hooks render cached data with no loading flash. */
export function getCachedForecast(latitude: number, longitude: number): ForecastResponse | undefined {
  return forecastCache.get(cacheKey(latitude, longitude))
}

/**
 * Fetch current conditions + 14 days of hourly and daily forecast.
 *
 * Query parameters worth understanding:
 *  - `current` / `hourly` / `daily` list EXACTLY which variables we want;
 *    the response echoes them back as same-named fields (see types/weather.ts).
 *  - `forecast_days=14` gives us enough daily data for the two-week view and
 *    enough hourly data (14 × 24 = 336 h) to cover the 48-hour view.
 *  - `timezone=auto` makes Open-Meteo resolve the IANA timezone for the
 *    coordinates (e.g. "Africa/Harare") and return every timestamp in that
 *    LOCAL time. The app reads `timezone` from the response to drive the
 *    live clocks — it never hard-codes a zone.
 */
export async function fetchForecast(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<ForecastResponse> {
  const cached = getCachedForecast(latitude, longitude)
  if (cached) return cached

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
    hourly: 'temperature_2m,precipitation_probability,weather_code',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max',
    forecast_days: '14',
    timezone: 'auto',
  })

  const data = await getJson<ForecastResponse>(`${FORECAST_URL}?${params}`, signal)
  forecastCache.set(cacheKey(latitude, longitude), data)
  return data
}

/* ------------------------------------------------------------------ */
/* Geocoding                                                           */
/* ------------------------------------------------------------------ */

/**
 * Search for places by name (powers the autocomplete dropdown).
 * Returns up to 8 matches; an empty array when nothing matches — note that
 * the API omits the `results` key entirely rather than sending `[]`.
 *
 * NOTE ON REVERSE GEOCODING: the Open-Meteo Geocoding API is forward-only.
 * It requires a `name` parameter and has no coordinates→name endpoint
 * (passing latitude/longitude returns an error — verified against the live
 * API). That's why the "Detect my location" feature labels the result
 * "My location" with its coordinates instead of a resolved place name; the
 * timezone still comes correctly from the forecast response.
 */
export async function searchLocations(query: string, signal?: AbortSignal): Promise<GeocodingResult[]> {
  const params = new URLSearchParams({
    name: query,
    count: '8',
    language: 'en',
    format: 'json',
  })

  const data = await getJson<GeocodingResponse>(`${GEOCODING_URL}?${params}`, signal)
  return data.results ?? []
}

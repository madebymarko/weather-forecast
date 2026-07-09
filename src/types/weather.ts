/**
 * TypeScript interfaces for the two Open-Meteo APIs this app consumes.
 *
 * These are hand-written from the API docs (https://open-meteo.com/en/docs)
 * and only describe the fields we actually request — Open-Meteo returns
 * exactly the variables you ask for in the query string, so the shape of
 * `current`, `hourly` and `daily` mirrors the `&current=`, `&hourly=` and
 * `&daily=` parameters built in src/api/openMeteo.ts.
 */

/** A place the app can show weather for (preset city, search result, or geolocation). */
export interface Location {
  /** Stable identity used for React keys and the forecast cache. */
  id: string
  name: string
  /** Country name, or '' when unknown (e.g. raw geolocation coordinates). */
  country: string
  /** First-level admin region (province/state), when the geocoder provides one. */
  admin1?: string
  latitude: number
  longitude: number
}

/* ------------------------------------------------------------------ */
/* Geocoding API — https://geocoding-api.open-meteo.com/v1/search      */
/* ------------------------------------------------------------------ */

/** One match from the geocoding search endpoint. */
export interface GeocodingResult {
  id: number
  name: string
  latitude: number
  longitude: number
  elevation?: number
  /** ISO-3166 alpha-2, e.g. "ZW". */
  country_code?: string
  country?: string
  /** Admin hierarchy, most significant first (province → district → …). */
  admin1?: string
  admin2?: string
  /** IANA timezone, e.g. "Africa/Harare". */
  timezone?: string
  population?: number
}

/** Envelope returned by /v1/search. `results` is ABSENT (not []) when nothing matches. */
export interface GeocodingResponse {
  results?: GeocodingResult[]
  generationtime_ms: number
}

/* ------------------------------------------------------------------ */
/* Forecast API — https://api.open-meteo.com/v1/forecast               */
/* ------------------------------------------------------------------ */

/**
 * `current` block. `time` is an ISO-8601 string in the LOCATION's local time
 * (because we request timezone=auto), e.g. "2026-07-09T14:15".
 */
export interface CurrentWeather {
  time: string
  interval: number
  temperature_2m: number
  relative_humidity_2m: number
  /** WMO weather interpretation code — see src/utils/weatherCodes.ts. */
  weather_code: number
  wind_speed_10m: number
}

/**
 * `hourly` block: parallel arrays, one entry per hour.
 * time[i] pairs with temperature_2m[i], weather_code[i], etc.
 */
export interface HourlyForecast {
  time: string[]
  temperature_2m: number[]
  precipitation_probability: number[]
  weather_code: number[]
}

/** `daily` block: parallel arrays, one entry per day (time[i] is "YYYY-MM-DD"). */
export interface DailyForecast {
  time: string[]
  weather_code: number[]
  temperature_2m_max: number[]
  temperature_2m_min: number[]
  precipitation_sum: number[]
  precipitation_probability_max: number[]
}

/** Units for each requested variable, e.g. { temperature_2m: "°C" }. */
export type VariableUnits = Record<string, string>

/** Top-level forecast response for our particular query string. */
export interface ForecastResponse {
  latitude: number
  longitude: number
  elevation: number
  /** IANA timezone resolved by timezone=auto, e.g. "Africa/Harare" — drives the live clocks. */
  timezone: string
  timezone_abbreviation: string
  utc_offset_seconds: number
  current: CurrentWeather
  current_units: VariableUnits
  hourly: HourlyForecast
  hourly_units: VariableUnits
  daily: DailyForecast
  daily_units: VariableUnits
}

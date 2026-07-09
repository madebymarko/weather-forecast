import { useWeather } from '../hooks/useWeather'
import { useLocalClock } from '../hooks/useLocalClock'
import { describeWeather } from '../utils/weatherCodes'
import { ForecastTabs } from './ForecastTabs'
import type { Location } from '../types/weather'

interface DetailPanelProps {
  location: Location
  onClose: () => void
}

/**
 * Full weather for one location: current conditions header (with live local
 * clock and the IANA timezone from the API) plus the hourly/daily/weekly tabs.
 * Shown for whichever location is selected — a preset city, a search result,
 * or the geolocated position; all three flow through the same component.
 */
export function DetailPanel({ location, onClose }: DetailPanelProps) {
  const { data, loading, error } = useWeather(location.latitude, location.longitude)
  const clock = useLocalClock(data?.timezone)

  const subtitle = [location.admin1, location.country].filter(Boolean).join(', ')

  return (
    <section className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-5 backdrop-blur sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-50">{location.name}</h2>
          {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
          {data && (
            <p className="mt-1 font-mono text-sm tabular-nums text-sky-300">
              {clock.time} · {clock.date}
              <span className="ml-2 text-xs text-slate-500">({data.timezone})</span>
            </p>
          )}
        </div>

        <div className="flex items-start gap-4">
          {data && (
            <div className="flex items-center gap-3 text-right">
              <div>
                <p className="text-3xl font-bold tabular-nums text-slate-50">
                  {Math.round(data.current.temperature_2m)}
                  {data.current_units.temperature_2m}
                </p>
                <p className="text-sm text-slate-300">
                  {describeWeather(data.current.weather_code).label} · 💨{' '}
                  {Math.round(data.current.wind_speed_10m)} {data.current_units.wind_speed_10m} · 💧{' '}
                  {data.current.relative_humidity_2m}%
                </p>
              </div>
              <span className="text-5xl">{describeWeather(data.current.weather_code).icon}</span>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-full bg-slate-700/60 px-3 py-1.5 text-sm text-slate-300 transition hover:bg-slate-700"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="mt-5">
        {loading && (
          <div className="flex h-32 items-center justify-center gap-2 text-sm text-slate-400">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-500 border-t-transparent" />
            Loading forecast…
          </div>
        )}
        {error && (
          <p className="rounded-lg bg-red-500/10 p-4 text-sm text-red-300">
            Couldn't load the forecast: {error}
          </p>
        )}
        {data && <ForecastTabs data={data} />}
      </div>
    </section>
  )
}

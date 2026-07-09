import { useWeather } from '../hooks/useWeather'
import { useLocalClock } from '../hooks/useLocalClock'
import { describeWeather } from '../utils/weatherCodes'
import type { Location } from '../types/weather'

interface CityCardProps {
  location: Location
  selected: boolean
  onSelect: (location: Location) => void
}

/**
 * Dashboard card: current conditions + a live local clock for one location.
 * Clicking it opens the detail panel with the hourly/daily/weekly tabs.
 */
export function CityCard({ location, selected, onSelect }: CityCardProps) {
  const { data, loading, error } = useWeather(location.latitude, location.longitude)
  // The IANA timezone comes from the API response (timezone=auto) — each
  // card ticks in its own zone, nothing is assumed from the country.
  const clock = useLocalClock(data?.timezone)

  const subtitle = [location.admin1, location.country].filter(Boolean).join(', ')

  return (
    <button
      type="button"
      onClick={() => onSelect(location)}
      aria-pressed={selected}
      className={`group flex w-full flex-col gap-4 rounded-2xl border p-5 text-left backdrop-blur transition
        ${
          selected
            ? 'border-sky-400/60 bg-sky-400/10 shadow-lg shadow-sky-900/30'
            : 'border-slate-700/60 bg-slate-800/40 hover:border-slate-500/60 hover:bg-slate-800/70'
        }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">{location.name}</h2>
          {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
        </div>
        <div className="text-right">
          <p className="font-mono text-lg tabular-nums text-sky-300">{clock.time}</p>
          <p className="text-xs text-slate-400">{clock.date}</p>
        </div>
      </div>

      {loading && (
        <div className="flex h-20 items-center gap-2 text-sm text-slate-400">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-500 border-t-transparent" />
          Loading current conditions…
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
          Couldn't load weather: {error}
        </p>
      )}

      {data && (
        <div className="flex items-end justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-4xl" role="img" aria-label={describeWeather(data.current.weather_code).label}>
              {describeWeather(data.current.weather_code).icon}
            </span>
            <div>
              <p className="text-3xl font-bold tabular-nums text-slate-50">
                {Math.round(data.current.temperature_2m)}
                {data.current_units.temperature_2m}
              </p>
              <p className="text-sm text-slate-300">{describeWeather(data.current.weather_code).label}</p>
            </div>
          </div>
          <dl className="space-y-1 text-right text-sm text-slate-300">
            <div>
              <dt className="sr-only">Wind speed</dt>
              <dd>
                💨 {Math.round(data.current.wind_speed_10m)} {data.current_units.wind_speed_10m}
              </dd>
            </div>
            <div>
              <dt className="sr-only">Humidity</dt>
              <dd>
                💧 {data.current.relative_humidity_2m}
                {data.current_units.relative_humidity_2m}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </button>
  )
}

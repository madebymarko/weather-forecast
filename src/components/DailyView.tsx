import { describeWeather } from '../utils/weatherCodes'
import { formatDay } from '../utils/localTime'
import type { ForecastResponse } from '../types/weather'

const DAYS_TO_SHOW = 7

/** Day-by-day forecast for the next 7 days: icon, high/low, precipitation. */
export function DailyView({ data }: { data: ForecastResponse }) {
  const { daily, daily_units } = data

  return (
    <ul className="divide-y divide-slate-700/60 rounded-xl bg-slate-800/40">
      {daily.time.slice(0, DAYS_TO_SHOW).map((day, i) => {
        const weather = describeWeather(daily.weather_code[i])
        return (
          <li key={day} className="grid grid-cols-[6rem_1fr_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[7rem_2fr_1fr_1fr]">
            <span className="text-sm font-medium text-slate-200">
              {i === 0 ? 'Today' : formatDay(day)}
            </span>
            <span className="flex items-center gap-2 text-sm text-slate-300">
              <span className="text-2xl" title={weather.label}>
                {weather.icon}
              </span>
              <span className="hidden sm:inline">{weather.label}</span>
            </span>
            <span className="text-sm tabular-nums text-blue-300">
              💧 {daily.precipitation_probability_max[i]}% · {daily.precipitation_sum[i]}{' '}
              {daily_units.precipitation_sum}
            </span>
            <span className="text-right text-sm tabular-nums">
              <span className="font-semibold text-slate-100">
                {Math.round(daily.temperature_2m_max[i])}°
              </span>
              <span className="text-slate-400"> / {Math.round(daily.temperature_2m_min[i])}°</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

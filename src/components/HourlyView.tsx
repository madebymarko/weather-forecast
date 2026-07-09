import { describeWeather } from '../utils/weatherCodes'
import { formatDay, formatHour } from '../utils/localTime'
import type { ForecastResponse } from '../types/weather'

const HOURS_TO_SHOW = 48

/**
 * Hour-by-hour forecast for the next 48 hours, as a horizontally scrollable
 * strip of hour chips.
 *
 * The API returns 14 days of hourly data starting at local midnight TODAY,
 * so we first locate the current hour: `current.time` ("2026-07-09T14:15")
 * truncated to the hour ("2026-07-09T14") prefixes exactly one entry in
 * `hourly.time`. We slice 48 entries from there.
 */
export function HourlyView({ data }: { data: ForecastResponse }) {
  const { hourly, hourly_units, current } = data

  const currentHourPrefix = current.time.slice(0, 13)
  const startIndex = Math.max(
    0,
    hourly.time.findIndex((t) => t.startsWith(currentHourPrefix)),
  )
  const endIndex = Math.min(startIndex + HOURS_TO_SHOW, hourly.time.length)

  const hours = []
  for (let i = startIndex; i < endIndex; i++) {
    hours.push({
      time: hourly.time[i],
      temperature: hourly.temperature_2m[i],
      precipProbability: hourly.precipitation_probability[i],
      weather: describeWeather(hourly.weather_code[i]),
      // Show a day label on the first chip and at every midnight boundary.
      isDayStart: i === startIndex || hourly.time[i].endsWith('T00:00'),
    })
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {hours.map((hour) => (
        <div
          key={hour.time}
          className="flex w-20 shrink-0 flex-col items-center gap-1 rounded-xl bg-slate-800/60 px-2 py-3 text-center"
        >
          <span className="h-4 text-[11px] font-medium text-sky-300">
            {hour.isDayStart ? formatDay(hour.time) : ''}
          </span>
          <span className="text-xs text-slate-400">{formatHour(hour.time)}</span>
          <span className="text-2xl" title={hour.weather.label}>
            {hour.weather.icon}
          </span>
          <span className="text-sm font-semibold tabular-nums text-slate-100">
            {Math.round(hour.temperature)}
            {hourly_units.temperature_2m}
          </span>
          <span className="text-xs tabular-nums text-blue-300">💧 {hour.precipProbability}%</span>
        </div>
      ))}
    </div>
  )
}

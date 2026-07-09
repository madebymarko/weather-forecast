import { describeWeather } from '../utils/weatherCodes'
import { formatShortDate, formatWeekday } from '../utils/localTime'
import type { DailyForecast, ForecastResponse } from '../types/weather'

interface WeekSummary {
  label: string
  /** Start/end indices into the daily arrays (end exclusive). */
  from: number
  to: number
  minTemp: number
  maxTemp: number
  totalPrecip: number
  maxPrecipProbability: number
}

/** Aggregate one 7-day slice of the daily arrays into a week summary. */
function summarizeWeek(daily: DailyForecast, label: string, from: number, to: number): WeekSummary {
  const mins = daily.temperature_2m_min.slice(from, to)
  const maxs = daily.temperature_2m_max.slice(from, to)
  const precip = daily.precipitation_sum.slice(from, to)
  const probs = daily.precipitation_probability_max.slice(from, to)

  return {
    label,
    from,
    to,
    minTemp: Math.min(...mins),
    maxTemp: Math.max(...maxs),
    totalPrecip: precip.reduce((sum, v) => sum + v, 0),
    maxPrecipProbability: Math.max(...probs),
  }
}

/**
 * Extended 14-day outlook grouped into two weeks. The forecast request asks
 * for forecast_days=14, so the daily arrays hold exactly the 14 entries we
 * split here: days 0–6 ("This week") and days 7–13 ("Next week").
 */
export function WeeklyView({ data }: { data: ForecastResponse }) {
  const { daily, daily_units } = data
  const midpoint = Math.min(7, daily.time.length)

  const weeks = [
    summarizeWeek(daily, 'This week', 0, midpoint),
    summarizeWeek(daily, 'Next week', midpoint, daily.time.length),
  ].filter((week) => week.to > week.from)

  return (
    <div className="space-y-6">
      {weeks.map((week) => (
        <section key={week.label}>
          <header className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-sky-300">
              {week.label}
              <span className="ml-2 font-normal normal-case tracking-normal text-slate-400">
                {formatShortDate(daily.time[week.from])} – {formatShortDate(daily.time[week.to - 1])}
              </span>
            </h3>
            <p className="text-sm tabular-nums text-slate-300">
              {Math.round(week.minTemp)}° to {Math.round(week.maxTemp)}° · 💧{' '}
              {week.totalPrecip.toFixed(1)} {daily_units.precipitation_sum} total ·{' '}
              {week.maxPrecipProbability}% max chance
            </p>
          </header>

          <div className="grid grid-cols-7 gap-1.5">
            {daily.time.slice(week.from, week.to).map((day, offset) => {
              const i = week.from + offset
              const weather = describeWeather(daily.weather_code[i])
              return (
                <div
                  key={day}
                  className="flex flex-col items-center gap-1 rounded-lg bg-slate-800/60 px-1 py-2 text-center"
                >
                  <span className="text-[11px] text-slate-400">{formatWeekday(day)}</span>
                  <span className="text-xl" title={weather.label}>
                    {weather.icon}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-slate-100">
                    {Math.round(daily.temperature_2m_max[i])}°
                  </span>
                  <span className="text-[11px] tabular-nums text-slate-400">
                    {Math.round(daily.temperature_2m_min[i])}°
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

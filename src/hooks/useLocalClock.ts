import { useEffect, useMemo, useState } from 'react'

export interface LocalClock {
  /** "14:32:05" in the target timezone, or a placeholder while loading. */
  time: string
  /** "Thu, 9 Jul" in the target timezone. */
  date: string
}

/**
 * useLocalClock — a live clock for an arbitrary IANA timezone.
 *
 * One `Date` (the absolute instant "now") ticks every second; formatting it
 * with Intl.DateTimeFormat + the `timeZone` option converts it to the city's
 * wall-clock time. The zone comes from the forecast response's `timezone`
 * field (timezone=auto), so nothing about any city's offset is hard-coded —
 * DST and future zone changes are the browser's problem, not ours.
 */
export function useLocalClock(timeZone: string | undefined): LocalClock {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Formatter construction is relatively expensive; rebuild only when the
  // timezone changes, not on every tick.
  const formatters = useMemo(() => {
    if (!timeZone) return null
    return {
      time: new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }),
      date: new Intl.DateTimeFormat('en-GB', {
        timeZone,
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    }
  }, [timeZone])

  if (!formatters) return { time: '--:--:--', date: '' }
  return { time: formatters.time.format(now), date: formatters.date.format(now) }
}

/**
 * Helpers for formatting Open-Meteo's LOCAL-time ISO strings.
 *
 * Because we request timezone=auto, every timestamp in a forecast response
 * ("2026-07-09T14:00", "2026-07-09") is already wall-clock time AT THE
 * LOCATION — no zone conversion is needed for display.
 *
 * Subtlety: `new Date("2026-07-09T14:00")` (no zone suffix) is parsed as the
 * BROWSER's local time. That's fine here because we immediately format it
 * back in the browser's local zone too, so the wall-clock fields round-trip
 * unchanged. We only ever use the Date object to derive labels (weekday,
 * "9 Jul") from the string — never to compare instants across zones.
 */

const formatterCache = new Map<string, Intl.DateTimeFormat>()

function getFormatter(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = JSON.stringify(options)
  let formatter = formatterCache.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-GB', options)
    formatterCache.set(key, formatter)
  }
  return formatter
}

/** "2026-07-09" or "2026-07-09T14:00" → "Thu 9 Jul". */
export function formatDay(localIso: string): string {
  return getFormatter({ weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(localIso))
}

/** "2026-07-09" → "Thu". */
export function formatWeekday(localIso: string): string {
  return getFormatter({ weekday: 'short' }).format(new Date(localIso))
}

/** "2026-07-09T14:00" → "14:00" — the hour is already local, just slice it out. */
export function formatHour(localIso: string): string {
  return localIso.slice(11, 16)
}

/** "2026-07-09" → "9 Jul". */
export function formatShortDate(localIso: string): string {
  return getFormatter({ day: 'numeric', month: 'short' }).format(new Date(localIso))
}

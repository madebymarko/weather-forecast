import { afterEach, expect, test, vi } from 'vitest'
import { formatDay, formatHour, formatWeekday } from '../src/utils/localTime'

afterEach(() => vi.unstubAllGlobals())

test('local timestamps keep their wall-clock time', () => {
  expect(formatHour('2026-07-09T14:00')).toBe('14:00')
  expect(formatDay('2026-07-09T14:00')).toMatch(/Thu,? 9 Jul/)
  expect(formatWeekday('2026-07-09T14:00')).toBe('Thu')
})

test('an error inside an HTTP 200 response is raised', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ error: true, reason: 'Bad latitude' }))
  const api = await import('../src/api/openMeteo')
  await expect(api.searchLocations('Harare')).rejects.toThrow('Bad latitude')
})

test('an HTTP failure is raised', async () => {
  vi.stubGlobal('fetch', async () => new Response('', { status: 500 }))
  const api = await import('../src/api/openMeteo')
  await expect(api.searchLocations('Harare')).rejects.toThrow('HTTP 500')
})

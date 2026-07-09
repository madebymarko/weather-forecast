import { useState } from 'react'
import { HourlyView } from './HourlyView'
import { DailyView } from './DailyView'
import { WeeklyView } from './WeeklyView'
import type { ForecastResponse } from '../types/weather'

type TabId = 'hourly' | 'daily' | 'weekly'

const TABS: { id: TabId; label: string }[] = [
  { id: 'hourly', label: 'Hourly (48 h)' },
  { id: 'daily', label: 'Daily (7 days)' },
  { id: 'weekly', label: 'Weekly (14 days)' },
]

/** Tab switcher between the three forecast views for one location. */
export function ForecastTabs({ data }: { data: ForecastResponse }) {
  const [active, setActive] = useState<TabId>('hourly')

  return (
    <div>
      <div role="tablist" aria-label="Forecast views" className="flex gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={active === tab.id}
            onClick={() => setActive(tab.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition
              ${
                active === tab.id
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-4">
        {active === 'hourly' && <HourlyView data={data} />}
        {active === 'daily' && <DailyView data={data} />}
        {active === 'weekly' && <WeeklyView data={data} />}
      </div>
    </div>
  )
}

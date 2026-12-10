import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { db } from '../data/db'
import { getSwaps } from '../data/store'
import { addDays, datesFrom, type ISODate } from '../engine/dates'
import type { Readiness } from '../engine/prescription'
import { DEPARTURE, inCamp, LAST_DAY, phaseFor, SESSION_NAMES, sessionType, START } from '../engine/programme'
import { DayView } from './DayView'
import { Header } from './ui'

const ICON = { strength: 'S', mobility: 'M', recovery: 'W', rest: '·', 'easy-mobility': 'G' }
const MARK = { completed: '✓', partial: '½', skipped: '✕', tennis: '🎾' }

export function CalendarScreen({
  today,
  activeDate,
  onStart,
  onResume,
}: {
  today: ISODate
  activeDate: ISODate | null
  onStart: (date: ISODate, readiness: Readiness, rounds: number) => void
  onResume: () => void
}) {
  const swaps = useLiveQuery(() => getSwaps(db), [])
  const logs = useLiveQuery(() => db.logs.toArray(), [])
  const [selected, setSelected] = useState<ISODate>(inCamp(today) ? today : today > LAST_DAY ? LAST_DAY : START)
  if (!swaps || !logs) return null
  const byDate = new Map(logs.map((l) => [l.date, l]))
  // Monday 7 Dec to Sunday 24 Jan: 7 full weeks
  const grid = datesFrom('2026-12-07', DEPARTURE)

  return (
    <div className="screen">
      <Header title="Calendar" sub="S strength · M mobility · W walk + mobility · G gentle · · rest" />
      <div className="cal" role="grid">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <div key={d} className="dow">
            {d}
          </div>
        ))}
        {grid.map((d) => {
          if (d === DEPARTURE) {
            return (
              <div key={d} className="cell go" aria-label="24 January, departure">
                <span className="n">24</span>✈️
              </div>
            )
          }
          if (!inCamp(d)) return <div key={d} className="cell empty" />
          const type = sessionType(d, swaps)
          const log = byDate.get(d)
          const phase = phaseFor(d)!
          const cls = ['cell', type, `ph-${phase.id}`, d === selected ? 'sel' : '', d === today ? 'today' : '', log ? `st-${log.status}` : '', d.slice(8) === '01' ? 'first' : ''].join(' ')
          return (
            <button key={d} className={cls} onClick={() => setSelected(d)} aria-label={`${d}: ${SESSION_NAMES[type]}${log ? `, ${log.status}` : ''}`}>
              <span className="n">{Number(d.slice(8))}</span>
              <span className="t">{log ? MARK[log.status] : ICON[type]}</span>
            </button>
          )
        })}
      </div>
      <div className="row">
        <button className="small" disabled={selected <= START} onClick={() => setSelected(addDays(selected, -1))} aria-label="Previous day">
          ‹
        </button>
        <div className="grow center muted">{selected === today ? 'Today' : ''}</div>
        <button className="small" disabled={selected >= LAST_DAY} onClick={() => setSelected(addDays(selected, 1))} aria-label="Next day">
          ›
        </button>
      </div>
      <DayView key={selected} date={selected} today={today} activeDate={activeDate} onStart={onStart} onResume={onResume} />
    </div>
  )
}

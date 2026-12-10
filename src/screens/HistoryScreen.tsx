import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { getSwaps } from '../data/store'
import { shortDate, type ISODate } from '../engine/dates'
import { READINESS } from '../engine/prescription'
import { SESSION_NAMES } from '../engine/programme'
import { computeStats } from '../engine/stats'
import { Header, minutesText, STATUS_LABEL } from './ui'

export function HistoryScreen({ today }: { today: ISODate }) {
  const logs = useLiveQuery(() => db.logs.orderBy('date').reverse().toArray(), [])
  const swaps = useLiveQuery(() => getSwaps(db), [])
  if (!logs || !swaps) return null
  const s = computeStats(logs, swaps, today)

  return (
    <div className="screen">
      <Header title="History" />
      <div className="tiles">
        <div className="tile">
          <div className="v">{s.workoutsDone}</div>
          <div className="l">workouts</div>
        </div>
        <div className="tile">
          <div className="v">{s.adherence == null ? '–' : `${s.adherence}%`}</div>
          <div className="l">of {s.plannedSoFar} planned</div>
        </div>
        <div className="tile">
          <div className="v">{s.minutes}</div>
          <div className="l">minutes</div>
        </div>
      </div>
      <p className="small-print muted center">
        {s.partial} partly done · {s.skipped} skipped · {s.restDayWalks} rest-day walks. Rest days don’t count against you.
      </p>
      {logs.length === 0 ? (
        <p className="empty center">Nothing logged yet. Your sessions will appear here.</p>
      ) : (
        <ul className="list">
          {logs.map((l) => (
            <li key={l.date} className={`hist st-${l.status}`}>
              <div className="row">
                <div className="grow">
                  <div className="exname">{shortDate(l.date)}</div>
                  <div className="muted small-print">
                    {l.type === 'rest' ? 'Rest-day walk' : SESSION_NAMES[l.type]}
                    {l.type === 'strength' && l.status !== 'tennis' ? ` · ${l.actualRounds}/${l.plannedRounds} rounds` : ''}
                    {l.durationSeconds ? ` · ${minutesText(l.durationSeconds)}` : ''}
                    {l.readiness && l.readiness !== 'ready' ? ` · ${READINESS.find((r) => r.id === l.readiness)?.label}` : ''}
                  </div>
                  {l.notes && <div className="small-print">“{l.notes}”</div>}
                </div>
                <span className="badge">{STATUS_LABEL[l.status]}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// One day's plan: readiness, rounds, the exercise list, start button and logging.

import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { db, type Log } from '../data/db'
import { deleteLog, getCustom, getSettings, getSwaps, saveLog, saveSwaps } from '../data/store'
import { shortDate, type ISODate } from '../engine/dates'
import { demoUrl, EXERCISES } from '../engine/exercises'
import { doseText, planSession, READINESS, type Readiness } from '../engine/prescription'
import { applySwap, CAMP_DATES, canSwap, SESSION_NAMES, sessionType, swapWarnings, SWAP_CUTOFF } from '../engine/programme'
import { buildQueue, estimateMinutes } from '../engine/queue'
import type { LogStatus } from '../engine/session'
import { Diagram } from './Diagram'
import { MuscleMap } from './MuscleMap'
import { minutesText, Seg, Sheet, STATUS_LABEL } from './ui'

export function DayView({
  date,
  today,
  activeDate,
  onStart,
  onResume,
}: {
  date: ISODate
  today: ISODate
  activeDate: ISODate | null
  onStart: (date: ISODate, readiness: Readiness, rounds: number) => void
  onResume: () => void
}) {
  const swaps = useLiveQuery(() => getSwaps(db), [])
  const settings = useLiveQuery(() => getSettings(db), [])
  const log = useLiveQuery(() => db.logs.get(date), [date])
  const custom = useLiveQuery(() => getCustom(db), [])
  const [readiness, setReadiness] = useState<Readiness>('ready')
  const [rounds, setRounds] = useState<number | undefined>(undefined)
  const [moving, setMoving] = useState(false)
  const [notes, setNotes] = useState<string | null>(null)

  if (!swaps || !settings || !custom) return null

  const type = sessionType(date, swaps)
  const plan = planSession(date, type, readiness, rounds, custom)
  const steps = buildQueue(plan, settings)
  const minutes = plan.exercises.length ? estimateMinutes(steps) : 0
  const future = date > today
  const swapped = swaps[date] && swaps[date] !== date
  const advice = READINESS.find((r) => r.id === readiness)!.advice

  const logAs = async (status: LogStatus) => {
    const entry: Log = {
      date,
      status,
      type: plan.type,
      plannedRounds: plan.rounds,
      actualRounds: status === 'completed' ? plan.rounds : 0,
      readiness,
      durationSeconds: status === 'completed' ? minutes * 60 : 0,
      completedAt: Date.now(),
      notes: log?.notes ?? '',
    }
    await saveLog(db, entry)
  }

  return (
    <div className="day">
      <div className="card">
        <div className="muted">
          {shortDate(date)} · {plan.phase?.name ?? ''} phase
        </div>
        <h2 className="title">{plan.title}</h2>
        {swapped && <div className="muted small-print">Moved from {shortDate(swaps[date])}</div>}
        {plan.phase && <p className="small-print muted">{plan.phase.focus}</p>}
        {minutes > 0 && (
          <div className="pills">
            <span className="pill">≈ {minutes} min</span>
            {plan.type === 'strength' && <span className="pill">{plan.rounds} round{plan.rounds > 1 ? 's' : ''}</span>}
          </div>
        )}
      </div>

      {log && (
        <div className={`card status ${log.status}`}>
          <div className="row">
            <div className="grow">
              <div className="name">{STATUS_LABEL[log.status]}</div>
              <div className="muted small-print">
                {log.type === 'strength' && log.status !== 'tennis' ? `${log.actualRounds} of ${log.plannedRounds} rounds · ` : ''}
                {log.durationSeconds ? minutesText(log.durationSeconds) : ''}
                {log.readiness ? ` · ${READINESS.find((r) => r.id === log.readiness)?.label}` : ''}
              </div>
              {log.notes && <div className="small-print">“{log.notes}”</div>}
            </div>
            <button className="small" onClick={() => confirm('Remove this log?') && deleteLog(db, date)}>
              Undo
            </button>
          </div>
          {notes == null ? (
            <button className="link" onClick={() => setNotes(log.notes)}>
              {log.notes ? 'Edit note' : 'Add a note'}
            </button>
          ) : (
            <div className="col">
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} aria-label="Note" />
              <button className="small" onClick={async () => { await saveLog(db, { ...log, notes }); setNotes(null) }}>
                Save note
              </button>
            </div>
          )}
        </div>
      )}

      {plan.type !== 'rest' && !log && !future && (
        <div className="card col">
          <h3>How do you feel?</h3>
          <div className="ready-grid" role="radiogroup" aria-label="Readiness">
            {READINESS.map((r) => (
              <button key={r.id} role="radio" aria-checked={readiness === r.id} className={readiness === r.id ? 'on' : ''} onClick={() => setReadiness(r.id)}>
                {r.label}
              </button>
            ))}
          </div>
          <p className="small-print">{advice}</p>
          {plan.type === 'strength' && plan.maxRounds > 1 && (
            <>
              <h3>Rounds</h3>
              <Seg
                label="Rounds"
                value={plan.rounds}
                onChange={setRounds}
                options={[1, 2, 3].map((n) => ({ value: n, label: String(n), disabled: n > plan.maxRounds }))}
              />
              {plan.rounds > (plan.phase?.defaultRounds ?? 1) && <p className="small-print warn">Extra round: only if you feel recovered.</p>}
            </>
          )}
        </div>
      )}

      {plan.notice && <p className="notice">{plan.notice}</p>}

      {plan.exercises.length > 0 && (
        <div className="card">
          <p className="small-print muted">Tap an exercise for its diagram and how-to.</p>
          {plan.type === 'strength' && <p className="small-print muted">About 5 min hands-free warm-up, then each round in order with {settings.restSeconds} sec rests, {settings.roundRestSeconds} sec between rounds, and a 5 min stretch to finish.</p>}
          <ol className="exlist">
            {plan.exercises.map((e) => (
              <li key={e.exerciseId}>
                <details>
                  <summary className="row">
                    <div className="grow">
                      <div className="exname">{e.name}</div>
                      <div className="muted small-print">
                        {doseText(e)}
                        {e.load ? ` · ${e.load}` : ''}
                        {e.note ? ` · ${e.note}` : ''}
                      </div>
                    </div>
                    <span className="chev" aria-hidden="true">
                      ▾
                    </span>
                  </summary>
                  <div className="col how">
                    <Diagram id={e.exerciseId} />
                    <MuscleMap id={e.exerciseId} />
                    <ul className="cues">
                      {EXERCISES[e.exerciseId].cues.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                    <a className="demo" href={demoUrl(EXERCISES[e.exerciseId])} target="_blank" rel="noreferrer">
                      ▶ Watch a video demo
                    </a>
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </div>
      )}

      {!future && (
        <div className="col">
          {activeDate === date ? (
            <button className="primary big" onClick={onResume}>
              Resume workout
            </button>
          ) : (
            plan.exercises.length > 0 && (
              <button
                className="primary big"
                disabled={activeDate != null}
                onClick={() => (!log || confirm('This day is already logged. Start again and replace the log?')) && onStart(date, readiness, plan.rounds)}
              >
                {activeDate != null ? 'Another workout is in progress' : log ? 'Do it again' : 'Start guided workout'}
              </button>
            )
          )}
          {!log && (
            <div className="logrow">
              {plan.type === 'rest' ? (
                <button onClick={() => logAs('completed')}>Log an easy walk</button>
              ) : (
                <>
                  <button onClick={() => logAs('completed')}>Mark done</button>
                  <button onClick={() => logAs('partial')}>Partly done</button>
                  <button onClick={() => logAs('skipped')}>Skipped</button>
                  {plan.type === 'strength' && <button onClick={() => logAs('tennis')}>Played tennis</button>}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {!log && date >= today && date < SWAP_CUTOFF && (
        <button className="link" onClick={() => setMoving(true)}>
          Move this session to another day
        </button>
      )}
      {moving && <MoveSheet date={date} today={today} swaps={swaps} onClose={() => setMoving(false)} />}
    </div>
  )
}

function MoveSheet({ date, today, swaps, onClose }: { date: ISODate; today: ISODate; swaps: Record<string, string>; onClose: () => void }) {
  const logs = useLiveQuery(() => db.logs.toArray(), []) ?? []
  const logged = (d: ISODate) => logs.some((l) => l.date === d)
  const options = CAMP_DATES.filter((d) => !canSwap(date, d, today, logged))
  const [target, setTarget] = useState<ISODate | ''>('')
  const next = target ? applySwap(date, target, swaps) : null
  const warnings = next ? swapWarnings([date, target as ISODate], next) : []

  return (
    <Sheet>
      <h2 className="title">Swap with which day?</h2>
      <p className="small-print muted">The two sessions trade places. Each is set for the phase of the day you do it.</p>
      <select value={target} onChange={(e) => setTarget(e.target.value)} aria-label="Day to swap with">
        <option value="">Choose a day…</option>
        {options.map((d) => (
          <option key={d} value={d}>
            {shortDate(d)} · {SESSION_NAMES[sessionType(d, swaps)]}
          </option>
        ))}
      </select>
      {warnings.map((w) => (
        <p key={w} className="warn small-print">
          ⚠ {w}
        </p>
      ))}
      <div className="row">
        <button className="grow" onClick={onClose}>
          Cancel
        </button>
        <button
          className="primary grow"
          disabled={!next}
          onClick={async () => {
            if (next) await saveSwaps(db, next)
            onClose()
          }}
        >
          {warnings.length ? 'Swap anyway' : 'Swap'}
        </button>
      </div>
    </Sheet>
  )
}

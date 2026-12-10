import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { getLastBackup, getSwaps } from '../data/store'
import { longDate, type ISODate } from '../engine/dates'
import type { Readiness } from '../engine/prescription'
import { DEPARTURE, daysToGo, LAST_DAY, START } from '../engine/programme'
import type { ActiveSession } from '../engine/session'
import { computeStats } from '../engine/stats'
import { DayView } from './DayView'

export function TodayScreen({
  today,
  active,
  onStart,
  onResume,
  onDiscard,
  onBackup,
}: {
  today: ISODate
  active: ActiveSession | null
  onStart: (date: ISODate, readiness: Readiness, rounds: number) => void
  onResume: () => void
  onDiscard: () => void
  onBackup: () => void
}) {
  const logs = useLiveQuery(() => db.logs.toArray(), [])
  const swaps = useLiveQuery(() => getSwaps(db), [])
  const lastBackup = useLiveQuery(() => getLastBackup(db), [])
  if (!logs || !swaps || lastBackup === undefined) return null

  const stats = computeStats(logs, swaps, today)
  const togo = daysToGo(today)
  const date = today < START ? START : today
  const backupOld = logs.length > 0 && (lastBackup == null || Date.now() - lastBackup > 7 * 86_400_000)

  return (
    <div className="screen">
      <header className="hero">
        <div className="muted small-print">{longDate(today)}</div>
        <h1>Snow Ready</h1>
        <div className="countdown">
          <strong>{togo}</strong> {togo === 1 ? 'day' : 'days'} until Japan 🏂
        </div>
      </header>

      {today < DEPARTURE && (
        <div className="tiles">
          <div className="tile">
            <div className="v">{stats.workoutsDone}</div>
            <div className="l">workouts done</div>
          </div>
          <div className="tile">
            <div className="v">{stats.adherence == null ? '–' : `${stats.adherence}%`}</div>
            <div className="l">of planned so far</div>
          </div>
          <div className="tile">
            <div className="v">{stats.strengthDone}</div>
            <div className="l">strength sessions</div>
          </div>
        </div>
      )}

      {active && (
        <div className="resume">
          <div className="muted">Workout in progress</div>
          <div className="name">
            {active.title} · step {Math.min(active.index + 1, active.steps.length)} of {active.steps.length}
          </div>
          <div className="row">
            <button className="primary grow" onClick={onResume}>
              Resume
            </button>
            <button onClick={() => confirm('Discard the workout in progress? Nothing will be logged.') && onDiscard()}>Discard</button>
          </div>
        </div>
      )}

      {backupOld && (
        <button className="warn-banner" onClick={onBackup}>
          {lastBackup == null ? 'No backup yet.' : 'Last backup over a week ago.'} Tap to back up your progress.
        </button>
      )}

      {today > LAST_DAY ? (
        <CampSummary stats={stats} />
      ) : (
        <>
          {today < START && <p className="notice">Training starts {longDate(START)}. Here is day 1.</p>}
          <DayView key={date} date={date} today={today} activeDate={active?.date ?? null} onStart={onStart} onResume={onResume} />
        </>
      )}
    </div>
  )
}

function CampSummary({ stats }: { stats: ReturnType<typeof computeStats> }) {
  return (
    <div className="card col">
      <h2 className="title">Camp complete. Enjoy Japan! 🗻</h2>
      <p>
        You did <strong>{stats.workoutsDone}</strong> workouts ({stats.strengthDone} strength) in {stats.minutes} minutes of training, {stats.adherence ?? 0}% of the plan.
      </p>
      <p className="small-print muted">On riding days: 5 minutes of the warm-up and ankle rocks before your first run. Gentle mobility in the evenings helps for back-to-back days.</p>
    </div>
  )
}

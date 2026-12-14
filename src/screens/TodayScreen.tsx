import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../data/db'
import { getLastBackup, getSwaps } from '../data/store'
import { longDate, type ISODate } from '../engine/dates'
import type { Readiness } from '../engine/prescription'
import type { SessionType } from '../engine/programme'
import { DEPARTURE, daysToGo, LAST_DAY, START } from '../engine/programme'
import type { ActiveSession } from '../engine/session'
import { computeStats, currentStreak } from '../engine/stats'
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
  onStart: (date: ISODate, readiness: Readiness, rounds: number, type?: SessionType) => void
  onResume: () => void
  onDiscard: () => void
  onBackup: () => void
}) {
  const logs = useLiveQuery(() => db.logs.toArray(), [])
  const swaps = useLiveQuery(() => getSwaps(db), [])
  const lastBackup = useLiveQuery(() => getLastBackup(db), [])
  if (!logs || !swaps || lastBackup === undefined) return null

  const stats = computeStats(logs, swaps, today)
  const streak = currentStreak(logs, swaps, today)
  const togo = daysToGo(today)
  const date = today < START ? START : today
  const backupOld = logs.length > 0 && (lastBackup == null || Date.now() - lastBackup > 7 * 86_400_000)

  return (
    <div className="screen">
      <header className="hero">
        <div className="muted small-print">{longDate(today)}</div>
        <h1>Snow Ready</h1>
        <div className="countdown">
          {today === DEPARTURE ? (
            <strong>Fly tonight ✈️</strong>
          ) : today > DEPARTURE ? (
            <strong>In Japan 🏂</strong>
          ) : (
            <>
              <strong>{togo}</strong> {togo === 1 ? 'day' : 'days'} until your flight ✈️
            </>
          )}
        </div>
      </header>

      {today < DEPARTURE && (
        <div className="tiles">
          <div className="tile">
            <div className="v">{streak}{streak > 0 ? ' 🔥' : ''}</div>
            <div className="l">day streak</div>
          </div>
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

      {today >= DEPARTURE && (
        <div className="card col">
          <h2 className="title">Ride days 🏂</h2>
          <p className="small-print muted">Most first-day injuries happen on cold first runs. Do the warm-up before your first run, and stretch each evening so your legs recover for the next day.</p>
          <button className="primary big" disabled={!!active} onClick={() => onStart(today, 'ready', 1, 'ride-am')}>
            Pre-ride warm-up · 5 min
          </button>
          <button className="big" disabled={!!active} onClick={() => onStart(today, 'ready', 1, 'ride-pm')}>
            Evening stretch · 8 min
          </button>
        </div>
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
    </div>
  )
}

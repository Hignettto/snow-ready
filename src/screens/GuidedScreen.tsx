// The guided workout: one movement at a time, with timers.
// Every change is saved straight away, so you can close the app and resume.

import { useEffect, useRef, useState } from 'react'
import { db } from '../data/db'
import { clearActive, saveActive, saveLog } from '../data/store'
import { demoUrl, EXERCISES } from '../engine/exercises'
import { READINESS, type Readiness } from '../engine/prescription'
import {
  completeStep,
  isFinished,
  previousStep,
  skipStep,
  summarise,
  tick,
  type ActiveSession,
} from '../engine/session'
import { extendTimer, formatClock, pauseTimer, remainingMs, startTimer } from '../engine/timer'
import { beep, unlockAudio, useWakeLock, wakeLockSupported } from './device'
import { Diagram } from './Diagram'
import { MuscleMap } from './MuscleMap'
import { minutesText, Sheet, STATUS_LABEL } from './ui'

const KIND_LABEL = { warmup: 'Warm-up', work: 'Exercise', rest: 'Rest', roundRest: 'Round recovery', cooldown: 'Cooldown', transition: 'Get ready' }

export function GuidedScreen({ initial, sound, onClose }: { initial: ActiveSession; sound: boolean; onClose: () => void }) {
  const [s, setS] = useState(initial)
  const [now, setNow] = useState(Date.now())
  const [quitting, setQuitting] = useState(false)
  const [notes, setNotes] = useState('')
  const [readiness, setReadiness] = useState<Readiness>(initial.readiness)
  const saved = useRef(initial)
  useWakeLock()

  const update = (next: ActiveSession) => {
    setS(next)
    saved.current = next
    void saveActive(db, next)
  }

  // Refresh 4 times a second; also catches up straight away when the app comes back.
  useEffect(() => {
    const refresh = () => {
      const t = Date.now()
      setNow(t)
      const cur = saved.current
      const next = tick(cur, t)
      if (next !== cur) {
        if (sound) beep(next.index !== cur.index ? 1 : 2)
        update(next)
      }
    }
    const id = setInterval(refresh, 250)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', refresh)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sound])

  const act = (f: (x: ActiveSession, t: number) => ActiveSession) => {
    unlockAudio()
    const t = Date.now()
    setNow(t)
    update(f(saved.current, t))
  }

  const ride = s.type === 'ride-am' || s.type === 'ride-pm'
  const finish = async (save: boolean) => {
    if (save && !ride) {
      const sum = summarise(saved.current, Date.now())
      await saveLog(db, {
        date: s.date,
        status: sum.status,
        type: s.type,
        plannedRounds: s.rounds,
        actualRounds: sum.actualRounds,
        readiness,
        durationSeconds: Math.min(sum.durationSeconds, 3 * 3600),
        completedAt: Date.now(),
        notes: notes.trim(),
      })
    }
    await clearActive(db)
    onClose()
  }

  const total = s.steps.length
  const workTotal = s.steps.filter((x) => x.kind === 'work').length

  if (isFinished(s)) {
    const sum = summarise(s, now)
    return (
      <div className="screen guided">
        <h1>{ride ? (s.type === 'ride-am' ? 'Warmed up. Have a great day! 🏂' : 'All done. Rest well 🌙') : 'Workout finished 🎉'}</h1>
        <div className="card">
          <div className="name">{STATUS_LABEL[sum.status]}</div>
          <div className="muted">
            {s.type === 'strength' ? `${sum.actualRounds} of ${s.rounds} rounds · ` : ''}
            {minutesText(sum.durationSeconds)}
          </div>
        </div>
        {!ride && <FinishForm notes={notes} setNotes={setNotes} readiness={readiness} setReadiness={setReadiness} />}
        <button className="primary big" onClick={() => finish(true)}>
          {ride ? 'Done' : 'Save workout'}
        </button>
        <button onClick={() => act(previousStep)}>‹ Back to last step</button>
      </div>
    )
  }

  const step = s.steps[s.index]
  const ex = EXERCISES[step.exerciseId]
  const next = s.steps.slice(s.index + 1).find((x) => x.kind !== 'rest' && x.kind !== 'roundRest' && x.kind !== 'transition')
  const left = remainingMs(s.timer, now)
  const isRest = step.kind === 'rest' || step.kind === 'roundRest' || step.kind === 'transition'
  const timed = !!step.seconds
  const t = s.timer.status
  const doneWork = s.results.filter((r, i) => r && s.steps[i].kind === 'work').length

  return (
    <div className={`screen guided ${isRest ? 'resting' : ''}`}>
      <div className="row">
        <button className="small" onClick={() => setQuitting(true)} aria-label="End workout">
          ✕
        </button>
        <div className="grow center muted">
          {s.title}
          {step.round ? ` · Round ${step.round} of ${s.rounds}` : ''}
        </div>
      </div>
      <progress max={workTotal} value={doneWork} aria-label={`${doneWork} of ${workTotal} exercises done`} />
      <div className="center muted small-print">
        Step {s.index + 1} of {total}
      </div>

      <div className="stage">
        <div className="kind">{KIND_LABEL[step.kind]}</div>
        <h1 className="exercise">{isRest ? (step.kind === 'transition' ? 'Get into position' : step.kind === 'rest' ? 'Rest' : 'Round recovery') : step.name}</h1>
        {step.side && <div className={`side ${step.side.toLowerCase()}`}>{step.side.toUpperCase()} SIDE</div>}
        {!isRest && <div className="dose">{step.reps ? `${step.reps} reps${step.perSide ? ' each side' : ''}` : step.detail}</div>}
        {step.load && <div className="muted">{step.load}</div>}
        {step.note && <div className="note">{step.note}</div>}

        {timed && (
          <div className={`clock ${t === 'done' ? 'over' : ''}`} aria-live="polite">
            {t === 'done' ? 'Time!' : formatClock(left)}
          </div>
        )}

        {isRest && next && (
          <div className="up-next">
            Next: <strong>{next.name}</strong> · {next.detail}
            <Diagram id={next.exerciseId} compact />
          </div>
        )}

        {!isRest && <Diagram id={step.exerciseId} />}
        {!isRest && <MuscleMap id={step.exerciseId} />}

        {!isRest && ex && (
          <ul className="cues">
            {ex.cues.map((c) => (
              <li key={c}>{c}</li>
            ))}
            {ex.easier && <li className="muted">Easier: {ex.easier}</li>}
          </ul>
        )}
        {!isRest && ex && step.kind === 'work' && (
          <a className="demo" href={demoUrl(ex)} target="_blank" rel="noreferrer">
            ▶ Watch a demo
          </a>
        )}
      </div>

      <div className="controls">
        {isRest ? (
          <div className="row">
            <button className="grow" onClick={() => act((x, n) => ({ ...x, timer: extendTimer(x.timer, 15_000, n) }))}>
              +15 sec
            </button>
            <button className="primary grow" onClick={() => act(completeStep)}>
              {step.kind === 'transition' ? 'Start now ›' : 'Skip rest ›'}
            </button>
          </div>
        ) : timed && t !== 'done' ? (
          <div className="row">
            <button
              className="primary big grow"
              onClick={() => act((x, n) => ({ ...x, timer: t === 'running' ? pauseTimer(x.timer, n) : startTimer(x.timer, n) }))}
            >
              {t === 'running' ? 'Pause' : t === 'paused' ? 'Resume' : 'Start timer'}
            </button>
            <button className="grow" onClick={() => act(completeStep)}>
              Done early ✓
            </button>
          </div>
        ) : (
          <button className="primary big" onClick={() => act(completeStep)}>
            {s.index === total - 1 ? 'Finish ✓' : 'Done ✓ Next'}
          </button>
        )}
        <div className="row">
          <button className="grow" disabled={s.index === 0} onClick={() => act(previousStep)}>
            ‹ Back
          </button>
          {!isRest && (
            <button className="grow" onClick={() => act(skipStep)}>
              Skip
            </button>
          )}
        </div>
        {!wakeLockSupported() && <p className="small-print muted center">Tip: your phone may lock during long holds. Raise auto-lock in Settings if it does.</p>}
      </div>

      {quitting && (
        <Sheet>
          <h2 className="title">End this workout?</h2>
          <p className="muted">Steps done so far can be saved as a partial session.</p>
          <button className="primary" onClick={() => finish(true)}>
            Save what I did
          </button>
          <button className="danger" onClick={() => confirm('Discard this workout? Nothing will be logged.') && finish(false)}>
            Discard workout
          </button>
          <button onClick={() => setQuitting(false)}>Keep going</button>
        </Sheet>
      )}
    </div>
  )
}

function FinishForm({
  notes,
  setNotes,
  readiness,
  setReadiness,
}: {
  notes: string
  setNotes: (s: string) => void
  readiness: Readiness
  setReadiness: (r: Readiness) => void
}) {
  return (
    <div className="card col">
      <h3>How did you feel before starting?</h3>
      <div className="ready-grid">
        {READINESS.map((r) => (
          <button key={r.id} className={readiness === r.id ? 'on' : ''} aria-pressed={readiness === r.id} onClick={() => setReadiness(r.id)}>
            {r.label}
          </button>
        ))}
      </div>
      <label>
        <h3>Notes (optional)</h3>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="e.g. wall sit felt easier, left knee fine" />
      </label>
    </div>
  )
}

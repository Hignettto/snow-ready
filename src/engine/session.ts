// The state of a workout in progress. Saved after every change, so closing
// the app or the phone restarting never loses your place.

import type { ISODate } from './dates'
import type { Readiness, SessionPlan } from './prescription'
import type { SessionType } from './programme'
import { buildQueue, type QueueSettings, type Step } from './queue'
import { newTimer, startTimer, tickTimer, type Timer } from './timer'

export type StepResult = 'done' | 'skipped' | null

export interface ActiveSession {
  version: 1
  date: ISODate
  type: SessionType
  title: string
  phaseName: string
  readiness: Readiness
  rounds: number
  steps: Step[]
  index: number
  results: StepResult[]
  timer: Timer
  startedAt: number
}

const isRest = (s: Step | undefined) => s?.kind === 'rest' || s?.kind === 'roundRest' || s?.kind === 'transition'
/** Rests, and timed warm-up and cooldown moves, run hands-free: they start and move on by themselves. */
export const isAuto = (s: Step | undefined) => isRest(s) || ((s?.kind === 'warmup' || s?.kind === 'cooldown') && !!s.seconds)

/** Moves to a step and sets up its timer. Hands-free steps start counting straight away. */
export function goTo(s: ActiveSession, index: number, now: number): ActiveSession {
  const step = s.steps[index]
  let timer = newTimer(step?.seconds ?? 0)
  if (isAuto(step)) timer = startTimer(timer, now)
  return { ...s, index, timer }
}

export function startSession(plan: SessionPlan, settings: QueueSettings, now: number): ActiveSession {
  const steps = buildQueue(plan, settings)
  const s: ActiveSession = {
    version: 1,
    date: plan.date,
    type: plan.type,
    title: plan.title,
    phaseName: plan.phase?.name ?? '',
    readiness: plan.readiness,
    rounds: plan.rounds,
    steps,
    index: 0,
    results: steps.map(() => null),
    timer: newTimer(0),
    startedAt: now,
  }
  return goTo(s, 0, now)
}

const mark = (s: ActiveSession, r: StepResult) => s.results.map((x, i) => (i === s.index ? r : x))

export const isFinished = (s: ActiveSession) => s.index >= s.steps.length

export const completeStep = (s: ActiveSession, now: number) => goTo({ ...s, results: mark(s, 'done') }, s.index + 1, now)
export const skipStep = (s: ActiveSession, now: number) => goTo({ ...s, results: mark(s, 'skipped') }, s.index + 1, now)
export const previousStep = (s: ActiveSession, now: number) => (s.index > 0 ? goTo(s, s.index - 1, now) : s)

/**
 * Called on each screen refresh. A rest that has run out moves on by itself;
 * a timed exercise only shows as done, you confirm it yourself.
 */
export function tick(s: ActiveSession, now: number): ActiveSession {
  if (isFinished(s)) return s
  const timer = tickTimer(s.timer, now)
  if (timer === s.timer) return s
  if (timer.status === 'done' && isAuto(s.steps[s.index])) return completeStep({ ...s, timer }, now)
  return { ...s, timer }
}

export type LogStatus = 'completed' | 'partial' | 'skipped' | 'tennis'

export function summarise(s: ActiveSession, now: number): { status: LogStatus; actualRounds: number; durationSeconds: number } {
  const work = s.steps.map((st, i) => ({ st, r: s.results[i] })).filter((x) => x.st.kind === 'work')
  const done = work.filter((x) => x.r === 'done').length
  const status: LogStatus = done === work.length && work.length > 0 ? 'completed' : done > 0 ? 'partial' : 'skipped'
  let actualRounds = 0
  for (let r = 1; r <= s.rounds; r++) {
    const inRound = work.filter((x) => x.st.round === r)
    if (inRound.length && inRound.every((x) => x.r === 'done')) actualRounds++
  }
  return { status, actualRounds, durationSeconds: Math.round((now - s.startedAt) / 1000) }
}

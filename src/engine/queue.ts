// Turns a session plan into the ordered list of steps the guided screen walks through.

import { doseText, type Prescribed, type SessionPlan } from './prescription'

export type StepKind = 'warmup' | 'work' | 'rest' | 'roundRest' | 'cooldown'

export interface Step {
  kind: StepKind
  exerciseId: string
  name: string
  detail: string
  /** Timed step length. Rep-based steps have no seconds. */
  seconds?: number
  reps?: number
  perSide?: boolean
  side?: 'Left' | 'Right'
  round?: number
  load?: string
  note?: string
}

export interface QueueSettings {
  restSeconds: number
  roundRestSeconds: number
}

/** Timed per-side movements become two steps (left, then right) so each side gets its own timer. */
function workSteps(p: Prescribed, round?: number): Step[] {
  const base: Step = {
    kind: 'work',
    exerciseId: p.exerciseId,
    name: p.name,
    detail: doseText(p),
    seconds: p.seconds,
    reps: p.reps,
    perSide: p.perSide,
    round,
    load: p.load,
    note: p.note,
  }
  if (p.seconds && p.perSide) {
    return (['Left', 'Right'] as const).map((side) => ({ ...base, side, detail: `${p.seconds} sec · ${side.toLowerCase()} side` }))
  }
  return [base]
}

export function buildQueue(plan: SessionPlan, settings: QueueSettings): Step[] {
  if (plan.type !== 'strength') return plan.exercises.flatMap((p) => workSteps(p))

  const steps: Step[] = [{ kind: 'warmup', exerciseId: 'warmup', name: 'Warm-up', detail: '2 min', seconds: 120 }]
  for (let r = 1; r <= plan.rounds; r++) {
    plan.exercises.forEach((p, i) => {
      steps.push(...workSteps(p, r))
      if (i < plan.exercises.length - 1) {
        steps.push({ kind: 'rest', exerciseId: 'rest', name: 'Rest', detail: `${settings.restSeconds} sec`, seconds: settings.restSeconds, round: r })
      }
    })
    if (r < plan.rounds) {
      steps.push({ kind: 'roundRest', exerciseId: 'rest', name: 'Round recovery', detail: `${settings.roundRestSeconds} sec`, seconds: settings.roundRestSeconds, round: r })
    }
  }
  steps.push({ kind: 'cooldown', exerciseId: 'cooldown', name: 'Cooldown', detail: '2 min', seconds: 120 })
  return steps
}

/** Rough session length in minutes (about 4 seconds per rep plus changeover time). */
export function estimateMinutes(steps: Step[]): number {
  let s = 0
  for (const st of steps) {
    if (st.seconds) s += st.seconds
    if (st.reps) s += st.reps * 4 * (st.perSide ? 2 : 1)
    if (st.kind === 'work') s += 10
  }
  return Math.max(1, Math.round(s / 60))
}

// What a session contains on a given date and readiness level.

import { applyCustom, type Customisations } from './custom'
import { EXERCISES } from './exercises'
import type { ISODate } from './dates'
import { phaseFor, type Phase, SESSION_NAMES, type SessionType } from './programme'

export type Readiness = 'ready' | 'sore' | 'exhausted' | 'pain'

export const READINESS: { id: Readiness; label: string; advice: string }[] = [
  { id: 'ready', label: 'Ready', advice: 'Normal session. Leave 2–3 reps in reserve.' },
  { id: 'sore', label: 'Mild soreness', advice: 'Lighter session: 1 round, fewer reps, bodyweight squats and lunges.' },
  { id: 'exhausted', label: 'Very sore / tired', advice: 'No strength today. Gentle mobility or full rest.' },
  { id: 'pain', label: 'Sharp or joint pain', advice: 'No strength today. Only do movements that are completely pain-free. See a doctor or physio if the pain is significant or lasts.' },
]

export interface Dose {
  reps?: number
  seconds?: number
  perSide?: boolean
}

export interface Prescribed extends Dose {
  exerciseId: string
  name: string
  load?: string
  note?: string
}

export interface SessionPlan {
  date: ISODate
  type: SessionType
  title: string
  phase: Phase | null
  readiness: Readiness
  rounds: number
  maxRounds: number
  exercises: Prescribed[]
  /** Shown above the plan, e.g. why strength was replaced. */
  notice?: string
  warmup: boolean
}

const ex = (exerciseId: string, dose: Dose, extra: Partial<Prescribed> = {}): Prescribed => ({
  exerciseId,
  name: EXERCISES[exerciseId].name,
  ...dose,
  ...extra,
})

/** The 7-exercise strength circuit for a phase. */
export function strengthCircuit(phase: Phase, readiness: Readiness): Prescribed[] {
  const p = phase.id
  if (readiness === 'sore') {
    const wall = Math.max(20, phase.wallSit - 15)
    return [
      ex('goblet-squat', { reps: 8 }, { name: 'Bodyweight squat', load: 'Bodyweight' }),
      ex('rdl', { reps: 8 }, { load: '10 kg' }),
      ex('reverse-lunge', { reps: 6, perSide: true }, { load: 'Bodyweight' }),
      ex('lateral-lunge', { reps: 6, perSide: true }, { load: 'Bodyweight' }),
      ex('suitcase-march', { seconds: 20, perSide: true }, { load: '10 kg' }),
      ex('wall-sit', { seconds: wall }),
      ex('plank', { seconds: 20 }),
    ]
  }
  const tempo = 'Lower over 3 seconds, pause 1 second'
  switch (p) {
    case 'build':
      return [
        ex('goblet-squat', { reps: 12 }, { load: '10 kg', note: tempo }),
        ex('rdl', { reps: 12 }, { load: '10 kg' }),
        ex('reverse-lunge', { reps: 8, perSide: true }, { load: 'Bodyweight or 10 kg goblet' }),
        ex('lateral-lunge', { reps: 8, perSide: true }, { load: 'Bodyweight' }),
        ex('suitcase-march', { seconds: 30, perSide: true }, { load: '10 kg' }),
        ex('wall-sit', { seconds: phase.wallSit }),
        ex('plank', { seconds: 30 }),
      ]
    case 'endurance':
      return [
        ex('goblet-squat', { reps: 15 }, { load: '10 kg', note: tempo }),
        ex('rdl', { reps: 15 }, { load: '10 kg' }),
        ex('reverse-lunge', { reps: 10, perSide: true }, { load: 'Bodyweight or 10 kg goblet' }),
        ex('lateral-lunge', { reps: 8, perSide: true }, { load: 'Bodyweight or 10 kg goblet' }),
        ex('suitcase-march', { seconds: 40, perSide: true }, { load: '10 kg' }),
        ex('wall-sit', { seconds: phase.wallSit }),
        ex('plank', { seconds: 40 }),
      ]
    case 'conditioning':
    case 'peak':
      return [
        ex('goblet-squat', { reps: 15 }, { load: '10 kg', note: 'Pause 2 seconds at the bottom' }),
        ex('sl-rdl', { reps: 8, perSide: true }, { load: '10 kg' }),
        ex('reverse-lunge', { reps: p === 'peak' ? 12 : 10, perSide: true }, { load: '10 kg goblet' }),
        ex('lateral-lunge', { reps: 10, perSide: true }, { load: '10 kg goblet' }),
        ex('suitcase-march', { seconds: 45, perSide: true }, { load: '10 kg' }),
        ex('wall-sit', { seconds: phase.wallSit }),
        ex('plank', { seconds: 45 }),
      ]
    case 'taper':
      return [
        ex('goblet-squat', { reps: 10 }, { load: '10 kg', note: 'Easy pace' }),
        ex('rdl', { reps: 10 }, { load: '10 kg' }),
        ex('reverse-lunge', { reps: 6, perSide: true }, { load: 'Bodyweight' }),
        ex('lateral-lunge', { reps: 6, perSide: true }, { load: 'Bodyweight' }),
        ex('suitcase-march', { seconds: 30, perSide: true }, { load: '10 kg' }),
        ex('wall-sit', { seconds: phase.wallSit }),
        ex('plank', { seconds: 30 }),
      ]
    default: // foundation
      return [
        ex('goblet-squat', { reps: 12 }, { load: '10 kg' }),
        ex('rdl', { reps: 12 }, { load: '10 kg' }),
        ex('reverse-lunge', { reps: 8, perSide: true }, { load: 'Bodyweight' }),
        ex('lateral-lunge', { reps: 8, perSide: true }, { load: 'Bodyweight' }),
        ex('suitcase-march', { seconds: 30, perSide: true }, { load: '10 kg' }),
        ex('wall-sit', { seconds: phase.wallSit }),
        ex('plank', { seconds: 30 }),
      ]
  }
}

const MOBILITY: Prescribed[] = [
  ex('ankle-rocks', { seconds: 45, perSide: true }),
  ex('hip-90-90', { seconds: 60 }),
  ex('sl-balance', { seconds: 45, perSide: true }),
  ex('hip-flexor', { seconds: 45, perSide: true }),
  ex('t-spine', { seconds: 45, perSide: true }),
  ex('calf-stretch', { seconds: 45, perSide: true }),
]

export function mobilitySession(kind: 'full' | 'gentle' | 'recovery'): Prescribed[] {
  if (kind === 'recovery') return [ex('walk', { seconds: 600 }), ...MOBILITY.slice(0, 3)]
  if (kind === 'gentle') return MOBILITY
  return [...MOBILITY, ex('dead-bug', { reps: 8, perSide: true }), ex('get-up', { reps: 5 })]
}

/**
 * Builds the plan for one date. `requestedRounds` is the user's choice and is
 * always clamped to what the phase and readiness allow.
 */
export function planSession(date: ISODate, type: SessionType, readiness: Readiness, requestedRounds?: number, custom?: Customisations): SessionPlan {
  const phase = phaseFor(date)
  const base = { date, phase, readiness, warmup: false, rounds: 0, maxRounds: 0 }

  if (type === 'strength' && phase && phase.maxRounds > 0) {
    if (readiness === 'exhausted' || readiness === 'pain') {
      const r = readiness === 'pain' ? 'pain' : 'exhausted'
      return {
        ...base,
        type: 'easy-mobility',
        title: 'Gentle mobility (instead of strength)',
        exercises: applyCustom(mobilitySession('gentle'), 'easy-mobility', custom, readiness).slice(0, 4),
        notice: r === 'pain' ? 'Strength is off today because of pain. Skip anything that hurts.' : 'Strength is off today. Do this only if it feels good, or rest.',
      }
    }
    const maxRounds = readiness === 'sore' ? 1 : phase.maxRounds
    const rounds = Math.min(maxRounds, Math.max(1, requestedRounds ?? phase.defaultRounds))
    return { ...base, type, title: SESSION_NAMES.strength, exercises: applyCustom(strengthCircuit(phase, readiness), 'strength', custom, readiness), rounds, maxRounds, warmup: true }
  }

  if (type === 'strength') {
    // A strength session moved into the recovery days is never allowed: fall back to gentle mobility.
    return { ...base, type: 'easy-mobility', title: SESSION_NAMES['easy-mobility'], exercises: applyCustom(mobilitySession('gentle'), 'easy-mobility', custom, readiness) }
  }

  if (type === 'rest') return { ...base, type, title: SESSION_NAMES.rest, exercises: [], notice: 'Full rest, or an optional easy walk.' }

  const tired = readiness === 'exhausted' || readiness === 'pain'
  const exercises =
    type === 'recovery'
      ? applyCustom(mobilitySession('recovery'), 'recovery', custom, readiness)
      : type === 'mobility' && !tired
        ? applyCustom(mobilitySession('full'), 'mobility', custom, readiness)
        : applyCustom(mobilitySession('gentle'), type === 'mobility' ? 'mobility' : 'easy-mobility', custom, readiness)
  return {
    ...base,
    type,
    title: SESSION_NAMES[type],
    exercises: tired ? exercises.slice(0, 4) : exercises,
    notice: readiness === 'pain' ? 'Only do movements that are completely pain-free.' : undefined,
  }
}

export function doseText(p: Dose): string {
  if (p.reps) return `${p.reps} reps${p.perSide ? ' each side' : ''}`
  if (p.seconds) {
    const t = p.seconds >= 120 ? `${Math.round(p.seconds / 60)} min` : `${p.seconds} sec`
    return `${t}${p.perSide ? ' each side' : ''}`
  }
  return ''
}

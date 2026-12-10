// Your own changes to each plan: exercises removed from, or added to, a session type.
// Stored separately from the plan, so the built-in progression still applies
// to everything you keep, and "Reset" brings the original back.

import { EXERCISES } from './exercises'
import type { Prescribed, Readiness } from './prescription'

export type PlanKey = 'strength' | 'mobility' | 'recovery' | 'easy-mobility'

export const PLAN_KEYS: { key: PlanKey; name: string }[] = [
  { key: 'strength', name: 'Strength circuit' },
  { key: 'mobility', name: 'Mobility & balance' },
  { key: 'recovery', name: 'Active recovery' },
  { key: 'easy-mobility', name: 'Gentle mobility' },
]

export interface PlanCustom {
  removed: string[]
  added: string[]
}

export type Customisations = Partial<Record<PlanKey, PlanCustom>>

/** Harder versions count as the same exercise, so removing one removes it in every phase. */
const SLOT: Record<string, string> = { 'sl-rdl': 'rdl' }
export const slotOf = (id: string) => SLOT[id] ?? id

const scale = (n: number | undefined, f: number, min: number) => (n ? Math.max(min, Math.round((n * f) / (min === 10 ? 5 : 1)) * (min === 10 ? 5 : 1)) : undefined)

/** Applies your removals and additions to a plan's exercise list. Never returns an empty list if the base had exercises. */
export function applyCustom(base: Prescribed[], key: PlanKey, custom: Customisations | undefined, readiness: Readiness): Prescribed[] {
  const c = custom?.[key]
  if (!c) return base
  const removed = new Set(c.removed)
  const kept = base.filter((p) => !removed.has(slotOf(p.exerciseId)))
  const present = new Set(kept.map((p) => slotOf(p.exerciseId)))
  const lighter = readiness === 'sore'
  const added: Prescribed[] = c.added
    .filter((id) => EXERCISES[id] && !present.has(slotOf(id)))
    .map((id) => {
      const e = EXERCISES[id]
      return {
        exerciseId: id,
        name: e.name,
        perSide: e.dose.perSide,
        reps: lighter ? scale(e.dose.reps, 0.7, 5) : e.dose.reps,
        seconds: lighter ? scale(e.dose.seconds, 0.67, 10) : e.dose.seconds,
        load: e.load,
        note: 'Added by you',
      }
    })
  const out = [...kept, ...added]
  return out.length ? out : base.slice(0, 1)
}

export function toggleExercise(custom: Customisations, key: PlanKey, id: string, inBase: boolean, include: boolean): Customisations {
  const c: PlanCustom = { removed: [...(custom[key]?.removed ?? [])], added: [...(custom[key]?.added ?? [])] }
  const slot = slotOf(id)
  if (inBase) {
    c.removed = include ? c.removed.filter((x) => x !== slot) : [...new Set([...c.removed, slot])]
  } else {
    c.added = include ? [...new Set([...c.added, id])] : c.added.filter((x) => x !== id)
  }
  const next = { ...custom, [key]: c }
  if (!c.removed.length && !c.added.length) delete next[key]
  return next
}

export function isCustomised(custom: Customisations, key: PlanKey) {
  const c = custom[key]
  return !!c && (c.removed.length > 0 || c.added.length > 0)
}

/** Checks stored or imported customisations, dropping anything unknown. */
export function cleanCustom(x: unknown): Customisations {
  const out: Customisations = {}
  if (!x || typeof x !== 'object') return out
  for (const { key } of PLAN_KEYS) {
    const c = (x as Record<string, unknown>)[key] as Record<string, unknown> | undefined
    if (!c || typeof c !== 'object') continue
    const ids = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((i): i is string => typeof i === 'string' && i in EXERCISES))] : [])
    const removed = ids(c.removed)
    const added = ids(c.added)
    if (removed.length || added.length) out[key] = { removed, added }
  }
  return out
}

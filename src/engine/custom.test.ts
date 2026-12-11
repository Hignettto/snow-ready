import { describe, expect, it } from 'vitest'
import { applyCustom, cleanCustom, toggleExercise } from './custom'
import { DIAGRAMS } from './diagrams'
import { EXERCISES } from './exercises'
import { MUSCLES } from './muscles'
import { planSession, strengthCircuit } from './prescription'
import { PHASES } from './programme'

describe('plan customisation', () => {
  it('removes and adds exercises in a plan', () => {
    let c = toggleExercise({}, 'strength', 'plank', true, false)
    c = toggleExercise(c, 'strength', 'glute-bridge', false, true)
    const ids = planSession('2026-12-14', 'strength', 'ready', 1, c).exercises.map((e) => e.exerciseId)
    expect(ids).not.toContain('plank')
    expect(ids[ids.length - 1]).toBe('glute-bridge')
  })
  it('removing a movement removes its harder version in later phases', () => {
    const c = toggleExercise({}, 'strength', 'rdl', true, false)
    const ids = planSession('2027-01-06', 'strength', 'ready', 2, c).exercises.map((e) => e.exerciseId)
    expect(ids).not.toContain('sl-rdl')
  })
  it('lightens added exercises when sore', () => {
    const c = toggleExercise({}, 'strength', 'step-up', false, true)
    const step = planSession('2026-12-14', 'strength', 'sore', 1, c).exercises.find((e) => e.exerciseId === 'step-up')!
    expect(step.reps).toBeLessThan(EXERCISES['step-up'].dose.reps!)
  })
  it('never leaves a plan empty', () => {
    const base = strengthCircuit(PHASES[0], 'ready')
    let c = {}
    for (const e of base) c = toggleExercise(c, 'strength', e.exerciseId, true, false)
    expect(applyCustom(base, 'strength', c, 'ready').length).toBe(1)
  })
  it('a reset (both lists empty) leaves no entry, and unknown ids are dropped', () => {
    const c = toggleExercise(toggleExercise({}, 'mobility', 'calf-stretch', true, false), 'mobility', 'calf-stretch', true, true)
    expect(c).toEqual({})
    expect(cleanCustom({ strength: { removed: ['nope', 'plank'], added: [5] }, bogus: {} })).toEqual({ strength: { removed: ['plank'], added: [] } })
  })
})

describe('diagrams', () => {
  it('every exercise has a diagram with matching labels', () => {
    for (const id of Object.keys(EXERCISES)) {
      expect(DIAGRAMS[id], id).toBeDefined()
      expect(DIAGRAMS[id].labels.length).toBe(DIAGRAMS[id].frames.length)
    }
  })
  it('every exercise you can do has a muscle map', () => {
    for (const id of Object.keys(EXERCISES)) {
      if (id === 'warmup' || id === 'cooldown') continue
      expect(MUSCLES[id]?.main.length, id).toBeGreaterThan(0)
    }
  })
})

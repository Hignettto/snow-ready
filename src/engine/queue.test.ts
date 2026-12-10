import { describe, expect, it } from 'vitest'
import { planSession } from './prescription'
import { buildQueue, estimateMinutes } from './queue'

const settings = { restSeconds: 20, roundRestSeconds: 90 }
const count = (rounds: number) => {
  const q = buildQueue(planSession('2027-01-06', 'strength', 'ready', rounds), settings)
  const entries = new Set(q.filter((s) => s.kind === 'work').map((s) => `${s.round}:${s.exerciseId}`))
  return {
    q,
    entries: entries.size,
    rests: q.filter((s) => s.kind === 'rest').length,
    roundRests: q.filter((s) => s.kind === 'roundRest').length,
    warmups: q.filter((s) => s.kind === 'warmup').length,
    cooldowns: q.filter((s) => s.kind === 'cooldown').length,
  }
}

describe('strength queue', () => {
  it('two rounds: 14 exercises, 12 rests, 1 round recovery, 1 warm-up, 1 cooldown', () => {
    expect(count(2)).toMatchObject({ entries: 14, rests: 12, roundRests: 1, warmups: 1, cooldowns: 1 })
  })
  it('three rounds: 21 exercises, 18 rests, 2 round recoveries', () => {
    expect(count(3)).toMatchObject({ entries: 21, rests: 18, roundRests: 2, warmups: 1, cooldowns: 1 })
  })
  it('alternates exercises (rotating circuit), never the same one twice in a row', () => {
    const work = count(2).q.filter((s) => s.kind === 'work')
    for (let i = 1; i < work.length; i++) {
      if (work[i].exerciseId === work[i - 1].exerciseId) expect(work[i].side).toBe('Right')
    }
  })
  it('splits timed per-side moves into left and right', () => {
    const march = count(1).q.filter((s) => s.exerciseId === 'suitcase-march')
    expect(march.map((s) => s.side)).toEqual(['Left', 'Right'])
  })
  it('estimates a sensible session length', () => {
    const m = estimateMinutes(count(2).q)
    expect(m).toBeGreaterThan(15)
    expect(m).toBeLessThan(35)
  })
})

describe('readiness', () => {
  it('mild soreness caps rounds at 1 and lowers every exercise', () => {
    const normal = planSession('2026-12-30', 'strength', 'ready', 2)
    const sore = planSession('2026-12-30', 'strength', 'sore', 3)
    expect(sore.rounds).toBe(1)
    sore.exercises.forEach((e, i) => {
      const n = normal.exercises[i]
      expect((e.reps ?? 0) + (e.seconds ?? 0)).toBeLessThan((n.reps ?? 0) + (n.seconds ?? 0))
    })
  })
  it('round choice cannot go above the phase maximum', () => {
    expect(planSession('2026-12-22', 'strength', 'ready', 3).rounds).toBe(2)
  })
  it('pain or exhaustion blocks strength', () => {
    for (const r of ['pain', 'exhausted'] as const) {
      const p = planSession('2026-12-11', 'strength', r)
      expect(p.type).not.toBe('strength')
      expect(p.exercises.some((e) => e.exerciseId === 'goblet-squat')).toBe(false)
    }
  })
  it('a strength session can never run in the final three days', () => {
    expect(planSession('2027-01-22', 'strength', 'ready').type).toBe('easy-mobility')
  })
})

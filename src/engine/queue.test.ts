import { describe, expect, it } from 'vitest'
import { planSession } from './prescription'
import { buildQueue, estimateMinutes } from './queue'

const settings = { restSeconds: 20, roundRestSeconds: 90 }
const blocks = (all: { kind: string }[], kind: string) => {
  const q = all.filter((s) => s.kind !== 'transition')
  return q.filter((s, i) => s.kind === kind && q[i - 1]?.kind !== kind).length
}
const count = (rounds: number) => {
  const q = buildQueue(planSession('2027-01-06', 'strength', 'ready', rounds), settings)
  const entries = new Set(q.filter((s) => s.kind === 'work').map((s) => `${s.round}:${s.exerciseId}`))
  return {
    q,
    entries: entries.size,
    rests: q.filter((s) => s.kind === 'rest').length,
    roundRests: q.filter((s) => s.kind === 'roundRest').length,
    // the warm-up and cooldown each happen once, as one block at the start / end
    warmups: blocks(q, 'warmup'),
    cooldowns: blocks(q, 'cooldown'),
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
  it('warm-up comes first and cooldown last', () => {
    const q = count(2).q
    expect(q[0].kind).toBe('warmup')
    expect(q[q.length - 1].kind).toBe('cooldown')
  })
  it('adds a 5 sec "get into position" before each timed warm-up and cooldown move, never elsewhere', () => {
    const q = count(2).q
    q.forEach((s, i) => {
      if (s.kind !== 'transition') return
      expect(s.seconds).toBe(5)
      expect(q[i + 1].exerciseId).toBe(s.exerciseId)
      expect(['warmup', 'cooldown']).toContain(q[i + 1].kind)
      expect(q[i + 1].seconds).toBeGreaterThan(0)
    })
    q.forEach((s, i) => {
      if (i > 0 && s.seconds && (s.kind === 'warmup' || s.kind === 'cooldown')) expect(q[i - 1].kind).toBe('transition')
    })
    expect(q[0].kind).toBe('warmup')
    const firstCool = q.findIndex((s) => s.kind === 'cooldown')
    expect(q[firstCool - 1].kind).toBe('transition')
  })
  it('estimates a sensible session length', () => {
    const m = estimateMinutes(count(2).q)
    expect(m).toBeGreaterThan(20)
    expect(m).toBeLessThan(40)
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
    expect(planSession('2027-01-20', 'strength', 'ready').type).toBe('easy-mobility')
  })
})

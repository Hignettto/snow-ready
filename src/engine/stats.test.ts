import { describe, expect, it } from 'vitest'
import type { Log } from '../data/db'
import { currentStreak } from './stats'

const log = (date: string, status: Log['status'] = 'completed'): Log => ({
  date, status, type: 'strength', plannedRounds: 1, actualRounds: 1, readiness: 'ready', durationSeconds: 600, completedAt: 0, notes: '',
})

// 2026-12-13 is a Sunday (planned rest day)
describe('streak', () => {
  it('is 0 with no logs', () => expect(currentStreak([], {}, '2026-12-14')).toBe(0))
  it('counts consecutive finished days', () => {
    expect(currentStreak([log('2026-12-10'), log('2026-12-11'), log('2026-12-12')], {}, '2026-12-12')).toBe(3)
  })
  it('survives a planned rest day without adding to it', () => {
    expect(currentStreak([log('2026-12-11'), log('2026-12-12'), log('2026-12-14')], {}, '2026-12-14')).toBe(3)
  })
  it('still stands from yesterday when today is not done yet', () => {
    expect(currentStreak([log('2026-12-11'), log('2026-12-12')], {}, '2026-12-14')).toBe(2)
  })
  it('is broken by a missed workout day', () => {
    expect(currentStreak([log('2026-12-10'), log('2026-12-12')], {}, '2026-12-12')).toBe(1)
  })
  it('is broken by a skipped session; partial and tennis count', () => {
    expect(currentStreak([log('2026-12-10'), log('2026-12-11', 'skipped'), log('2026-12-12')], {}, '2026-12-12')).toBe(1)
    expect(currentStreak([log('2026-12-10'), log('2026-12-11', 'partial'), log('2026-12-12')], {}, '2026-12-12')).toBe(3)
    expect(currentStreak([log('2026-12-11', 'tennis'), log('2026-12-12')], {}, '2026-12-12')).toBe(2)
  })
  it('a completed rest-day walk counts', () => {
    expect(currentStreak([log('2026-12-12'), { ...log('2026-12-13'), type: 'rest' }], {}, '2026-12-13')).toBe(2)
  })
})

import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, todayISO, weekday } from './dates'
import { applySwap, baseType, CAMP_DATES, canSwap, daysToGo, phaseFor, sessionType, swapWarnings } from './programme'
import { planSession } from './prescription'

describe('calendar', () => {
  it('has 43 camp days from 10 Dec to 21 Jan', () => {
    expect(CAMP_DATES).toHaveLength(43)
    expect(CAMP_DATES[0]).toBe('2026-12-10')
    expect(CAMP_DATES[42]).toBe('2027-01-21')
  })
  it('counts down correctly and never goes negative', () => {
    expect(daysToGo('2026-12-10')).toBe(42)
    expect(daysToGo('2027-01-21')).toBe(0)
    expect(daysToGo('2027-02-10')).toBe(0)
  })
  it('handles month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(daysBetween('2026-12-25', '2027-01-01')).toBe(7)
    expect(weekday('2026-12-10')).toBe(4) // Thursday
  })
  it('uses the local date, not UTC', () => {
    // 11pm local on 10 Dec is still 10 Dec whatever the time zone
    expect(todayISO(new Date(2026, 11, 10, 23, 30))).toBe('2026-12-10')
    expect(todayISO(new Date(2026, 11, 11, 0, 30))).toBe('2026-12-11')
  })
  it('follows the weekly pattern and phase overrides', () => {
    expect(baseType('2026-12-10')).toBe('mobility') // Thu
    expect(baseType('2026-12-11')).toBe('strength') // Fri
    expect(baseType('2026-12-12')).toBe('recovery') // Sat
    expect(baseType('2026-12-13')).toBe('rest') // Sun
    expect(baseType('2027-01-15')).toBe('strength') // Fri, taper
    expect(baseType('2027-01-18')).toBe('strength') // Mon, taper
    expect(baseType('2027-01-19')).toBe('easy-mobility') // no strength in the last 3 days
    expect(baseType('2027-01-20')).toBe('easy-mobility')
    expect(baseType('2027-01-21')).toBe('easy-mobility') // flight day
  })
  it('never has strength on consecutive days by default', () => {
    for (let i = 1; i < CAMP_DATES.length; i++) {
      expect(baseType(CAMP_DATES[i]) === 'strength' && baseType(CAMP_DATES[i - 1]) === 'strength').toBe(false)
    }
  })
  it('only makes 3 rounds optional, never the default', () => {
    for (const d of CAMP_DATES) {
      const p = phaseFor(d)!
      expect(p.defaultRounds).toBeLessThanOrEqual(2)
    }
    expect(phaseFor('2027-01-05')!.maxRounds).toBe(3)
    expect(planSession('2027-01-04', 'strength', 'ready').rounds).toBe(2)
  })
})

describe('swaps', () => {
  const none = () => false
  it('exchanges two sessions and can be swapped back', () => {
    const s = applySwap('2026-12-14', '2026-12-15', {})
    expect(sessionType('2026-12-14', s)).toBe('mobility')
    expect(sessionType('2026-12-15', s)).toBe('strength')
    expect(applySwap('2026-12-14', '2026-12-15', s)).toEqual({})
  })
  it('blocks swaps into the taper/recovery, the past, and logged days', () => {
    expect(canSwap('2027-01-13', '2027-01-15', '2026-12-10', none)).toMatch(/taper/)
    expect(canSwap('2026-12-11', '2026-12-12', '2026-12-12', none)).toMatch(/Past/)
    expect(canSwap('2026-12-14', '2026-12-15', '2026-12-10', (d) => d === '2026-12-15')).toMatch(/logged/)
    expect(canSwap('2026-12-14', '2026-12-15', '2026-12-10', none)).toBeNull()
  })
  it('warns about back-to-back strength days', () => {
    // Swap Tue 15 Dec (mobility) with Mon 14 Dec... then Wed 16 strength follows Tue 15 strength
    const s = applySwap('2026-12-14', '2026-12-15', {})
    expect(swapWarnings(['2026-12-14', '2026-12-15'], s).length).toBeGreaterThan(0)
  })
  it('doses a moved session for the day it is done on', () => {
    // Move Fri 17 Jan? (Sat) — use Fri 9 Jan strength into Tue 13 Jan (peak)
    const s = applySwap('2027-01-09', '2027-01-13', {})
    const plan = planSession('2027-01-13', sessionType('2027-01-13', s), 'ready')
    expect(plan.phase!.id).toBe('peak')
  })
})

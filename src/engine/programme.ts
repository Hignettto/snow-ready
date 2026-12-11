// The 43-day plan (10 Dec to the flight on Thursday 21 Jan): which session falls on which date, and what it contains.
// Pure functions only, so every rule can be tested.

import { addDays, datesFrom, daysBetween, weekday, type ISODate } from './dates'

export const START: ISODate = '2026-12-10'
/** Flight is the evening of 21 Jan; that morning is the last (gentle) session. */
export const LAST_DAY: ISODate = '2027-01-21'
export const DEPARTURE: ISODate = '2027-01-21'
export const CAMP_DATES = datesFrom(START, LAST_DAY) // 43 days

export const inCamp = (d: ISODate) => d >= START && d <= LAST_DAY
/** Days until departure, never negative. */
export const daysToGo = (today: ISODate) => Math.max(0, daysBetween(today, DEPARTURE))

// ---------------------------------------------------------------------------
// Phases

export type PhaseId = 'foundation' | 'build' | 'endurance' | 'conditioning' | 'peak' | 'taper' | 'recovery'

export interface Phase {
  id: PhaseId
  name: string
  from: ISODate
  to: ISODate
  defaultRounds: number
  maxRounds: number
  wallSit: number
  focus: string
}

export const PHASES: Phase[] = [
  { id: 'foundation', name: 'Foundation', from: '2026-12-10', to: '2026-12-20', defaultRounds: 1, maxRounds: 2, wallSit: 30, focus: 'Learn the movements. Go to 2 rounds if 1 feels easy.' },
  { id: 'build', name: 'Build', from: '2026-12-21', to: '2026-12-27', defaultRounds: 2, maxRounds: 2, wallSit: 45, focus: 'Slow, controlled lowering on every rep.' },
  { id: 'endurance', name: 'Endurance', from: '2026-12-28', to: '2027-01-03', defaultRounds: 2, maxRounds: 2, wallSit: 50, focus: 'More reps, same control.' },
  { id: 'conditioning', name: 'Conditioning', from: '2027-01-04', to: '2027-01-10', defaultRounds: 2, maxRounds: 3, wallSit: 60, focus: 'Harder single-leg variations. Third round only if you feel good.' },
  { id: 'peak', name: 'Peak', from: '2027-01-11', to: '2027-01-14', defaultRounds: 2, maxRounds: 3, wallSit: 60, focus: 'Hardest week. 3 rounds only if recovered.' },
  { id: 'taper', name: 'Taper', from: '2027-01-15', to: '2027-01-18', defaultRounds: 1, maxRounds: 2, wallSit: 30, focus: 'Easy rounds. Stay fresh.' },
  { id: 'recovery', name: 'Recovery', from: '2027-01-19', to: '2027-01-21', defaultRounds: 0, maxRounds: 0, wallSit: 0, focus: 'No strength. Gentle mobility and walking only.' },
]

export const phaseFor = (d: ISODate): Phase | null => PHASES.find((p) => d >= p.from && d <= p.to) ?? null

// ---------------------------------------------------------------------------
// Session types

export type SessionType = 'strength' | 'mobility' | 'recovery' | 'rest' | 'easy-mobility' | 'ride-am' | 'ride-pm'

export const SESSION_NAMES: Record<SessionType, string> = {
  strength: 'Strength circuit',
  mobility: 'Mobility & balance',
  recovery: 'Active recovery',
  rest: 'Rest day',
  'easy-mobility': 'Gentle mobility',
  'ride-am': 'Pre-ride warm-up',
  'ride-pm': 'Evening stretch',
}

/** The default session for a date, before any swaps. */
export function baseType(d: ISODate): SessionType {
  if (phaseFor(d)?.id === 'recovery') return 'easy-mobility'
  const dow = weekday(d)
  if (dow === 1 || dow === 3 || dow === 5) return 'strength'
  if (dow === 2 || dow === 4) return 'mobility'
  if (dow === 6) return 'recovery'
  return 'rest'
}

/** Swaps: "on date X, do the session originally planned for date Y". */
export type Swaps = Record<ISODate, ISODate>

export const sessionType = (d: ISODate, swaps: Swaps): SessionType => baseType(swaps[d] ?? d)

export const SWAP_CUTOFF: ISODate = '2027-01-15' // swaps only before the taper

export function canSwap(a: ISODate, b: ISODate, today: ISODate, finished: (d: ISODate) => boolean): string | null {
  if (a === b) return 'Pick a different day.'
  for (const d of [a, b]) {
    if (!inCamp(d) || d >= SWAP_CUTOFF) return 'Sessions can only be moved between days before the taper (15 January).'
    if (d < today) return 'Past days cannot be changed.'
    if (finished(d)) return 'One of those days already has a logged session.'
  }
  return null
}

export function applySwap(a: ISODate, b: ISODate, swaps: Swaps): Swaps {
  const next = { ...swaps }
  const srcA = swaps[a] ?? a
  const srcB = swaps[b] ?? b
  next[a] = srcB
  next[b] = srcA
  for (const k of [a, b]) if (next[k] === k) delete next[k]
  return next
}

const hard = (t: SessionType) => t === 'strength'

/** Warnings about back-to-back strength days that a set of swaps would create around the given dates. */
export function swapWarnings(dates: ISODate[], swaps: Swaps): string[] {
  const out = new Set<string>()
  for (const d of dates) {
    for (const [x, y] of [[addDays(d, -1), d], [d, addDays(d, 1)]]) {
      if (inCamp(x) && inCamp(y) && hard(sessionType(x, swaps)) && hard(sessionType(y, swaps))) {
        out.add(`This puts strength sessions on back-to-back days (${x.slice(5)} and ${y.slice(5)}).`)
      }
    }
  }
  return [...out]
}

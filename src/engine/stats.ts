// Progress numbers worked out from the logs (never stored).

import type { Log } from '../data/db'
import { addDays, type ISODate } from './dates'
import { CAMP_DATES, sessionType, type Swaps } from './programme'

export interface Stats {
  workoutsDone: number
  partial: number
  skipped: number
  /** Planned workouts (not rest days) up to and including today. */
  plannedSoFar: number
  adherence: number | null
  minutes: number
  strengthDone: number
  restDayWalks: number
}

export const countsAsDone = (l: Log | undefined) => l?.status === 'completed' || l?.status === 'tennis'

export function computeStats(logs: Log[], swaps: Swaps, today: ISODate): Stats {
  const byDate = new Map(logs.map((l) => [l.date, l]))
  const plannedDays = CAMP_DATES.filter((d) => d <= today && sessionType(d, swaps) !== 'rest')
  const workoutsDone = logs.filter((l) => l.type !== 'rest' && countsAsDone(l)).length
  const doneOnPlanned = plannedDays.filter((d) => countsAsDone(byDate.get(d))).length
  return {
    workoutsDone,
    partial: logs.filter((l) => l.status === 'partial').length,
    skipped: logs.filter((l) => l.status === 'skipped').length,
    plannedSoFar: plannedDays.length,
    adherence: plannedDays.length ? Math.round((doneOnPlanned / plannedDays.length) * 100) : null,
    minutes: Math.round(logs.reduce((s, l) => s + l.durationSeconds, 0) / 60),
    strengthDone: logs.filter((l) => l.type === 'strength' && countsAsDone(l)).length,
    restDayWalks: logs.filter((l) => l.type === 'rest' && l.status === 'completed').length,
  }
}

/**
 * Days in a row with a session done (completed, partial, or tennis), counting back from today.
 * Planned rest days with nothing logged don't break the streak (and don't add to it).
 * If today isn't done yet, the streak still stands from yesterday.
 */
export function currentStreak(logs: Log[], swaps: Swaps, today: ISODate): number {
  const byDate = new Map(logs.map((l) => [l.date, l]))
  const first = logs.reduce<ISODate | null>((m, l) => (m == null || l.date < m ? l.date : m), null)
  if (!first) return 0
  let streak = 0
  for (let d = today; d >= first; d = addDays(d, -1)) {
    const log = byDate.get(d)
    if (countsAsDone(log) || log?.status === 'partial') streak++
    else if (d === today) continue
    else if (sessionType(d, swaps) === 'rest' && !log) continue
    else break
  }
  return streak
}

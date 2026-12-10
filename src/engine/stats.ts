// Progress numbers worked out from the logs (never stored).

import type { Log } from '../data/db'
import type { ISODate } from './dates'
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

// Calendar dates as plain "YYYY-MM-DD" strings in the phone's own time zone.
// Day maths is done on the date numbers only (via UTC), so daylight-saving
// changes and time zones can never shift a day.

export type ISODate = string

const DAY_MS = 86_400_000

/** Today's date on this phone, e.g. "2026-12-10". */
export function todayISO(now: Date = new Date()): ISODate {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function toUTC(date: ISODate): number {
  const [y, m, d] = date.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export const isISODate = (s: unknown): s is ISODate =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(toUTC(s)).toISOString().slice(0, 10) === s

export const addDays = (date: ISODate, n: number): ISODate => new Date(toUTC(date) + n * DAY_MS).toISOString().slice(0, 10)

/** Whole days from a to b (positive when b is later). */
export const daysBetween = (a: ISODate, b: ISODate) => Math.round((toUTC(b) - toUTC(a)) / DAY_MS)

/** 0 = Sunday … 6 = Saturday. */
export const weekday = (date: ISODate) => new Date(toUTC(date)).getUTCDay()

export function datesFrom(start: ISODate, end: ISODate): ISODate[] {
  const out: ISODate[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d)
  return out
}

const fmt = (date: ISODate, opts: Intl.DateTimeFormatOptions) =>
  new Date(toUTC(date)).toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' })

/** "Thursday 10 December" */
export const longDate = (date: ISODate) => fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })
/** "Thu 10 Dec" */
export const shortDate = (date: ISODate) => fmt(date, { weekday: 'short', day: 'numeric', month: 'short' })

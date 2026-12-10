// A countdown that works from a fixed end time, not from counting ticks,
// so it stays correct when the phone sleeps or the app is in the background.

export interface Timer {
  status: 'idle' | 'running' | 'paused' | 'done'
  durationMs: number
  /** Time left when not running. */
  remainingMs: number
  /** When running: the moment it reaches zero (ms since 1970). */
  deadline: number | null
}

export const newTimer = (seconds: number): Timer => ({ status: 'idle', durationMs: seconds * 1000, remainingMs: seconds * 1000, deadline: null })

export function remainingMs(t: Timer, now: number): number {
  return t.status === 'running' && t.deadline != null ? Math.max(0, t.deadline - now) : t.remainingMs
}

export function startTimer(t: Timer, now: number): Timer {
  if (t.status === 'running' || t.status === 'done' || t.remainingMs <= 0) return t
  return { ...t, status: 'running', deadline: now + t.remainingMs }
}

export function pauseTimer(t: Timer, now: number): Timer {
  if (t.status !== 'running') return t
  return { ...t, status: 'paused', remainingMs: remainingMs(t, now), deadline: null }
}

/** Marks the timer done once its time has run out. Call this on every screen refresh. */
export function tickTimer(t: Timer, now: number): Timer {
  if (t.status === 'running' && remainingMs(t, now) <= 0) return { ...t, status: 'done', remainingMs: 0, deadline: null }
  return t
}

/** Adds time, e.g. "+15 s" on a rest. A finished timer starts running again. */
export function extendTimer(t: Timer, ms: number, now: number): Timer {
  if (t.status === 'running') return { ...t, deadline: (t.deadline ?? now) + ms, durationMs: t.durationMs + ms }
  if (t.status === 'done') return { ...t, status: 'running', remainingMs: ms, deadline: now + ms, durationMs: t.durationMs + ms }
  return { ...t, remainingMs: t.remainingMs + ms, durationMs: t.durationMs + ms }
}

export const formatClock = (ms: number) => {
  const s = Math.ceil(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

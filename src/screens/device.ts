// Phone features that are nice to have but never relied on:
// a beep, a buzz, and keeping the screen awake.

import { useEffect } from 'react'

let ctx: AudioContext | null = null

/** Must be called from a tap first (iPhone only allows sound after a tap). */
export function unlockAudio() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    ctx = null
  }
}

export function beep(times = 1) {
  try {
    navigator.vibrate?.(times === 1 ? 300 : [200, 100, 200])
  } catch {
    /* not supported */
  }
  if (!ctx) return
  for (let i = 0; i < times; i++) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = 880
    const t = ctx.currentTime + i * 0.25
    g.gain.setValueAtTime(0.25, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + 0.22)
  }
}

/** Keeps the screen on while mounted, where the phone allows it. Returns nothing; failure is silent. */
export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null
    let stopped = false
    const request = async () => {
      try {
        if (!stopped && document.visibilityState === 'visible' && 'wakeLock' in navigator) lock = await navigator.wakeLock.request('screen')
      } catch {
        lock = null
      }
    }
    void request()
    document.addEventListener('visibilitychange', request)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release().catch(() => {})
    }
  }, [])
}

export const wakeLockSupported = () => typeof navigator !== 'undefined' && 'wakeLock' in navigator

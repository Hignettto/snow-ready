import { describe, expect, it } from 'vitest'
import { planSession } from './prescription'
import { completeStep, previousStep, skipStep, startSession, summarise, tick } from './session'
import { extendTimer, pauseTimer, remainingMs, startTimer, newTimer, tickTimer } from './timer'

describe('timer', () => {
  it('counts from a deadline and survives the app sleeping', () => {
    let t = startTimer(newTimer(30), 0)
    expect(remainingMs(t, 10_000)).toBe(20_000)
    // phone asleep for 5 minutes: on return it is done, not stuck
    t = tickTimer(t, 300_000)
    expect(t.status).toBe('done')
  })
  it('pauses and resumes', () => {
    let t = startTimer(newTimer(30), 0)
    t = pauseTimer(t, 10_000)
    expect(remainingMs(t, 99_000)).toBe(20_000)
    t = startTimer(t, 100_000)
    expect(remainingMs(t, 105_000)).toBe(15_000)
  })
  it('extends a rest', () => {
    const t = extendTimer(startTimer(newTimer(20), 0), 15_000, 5_000)
    expect(remainingMs(t, 5_000)).toBe(30_000)
  })
})

describe('guided session', () => {
  const plan = planSession('2027-01-06', 'strength', 'ready', 2)
  const settings = { restSeconds: 20, roundRestSeconds: 90 }

  it('rests start and move on by themselves; exercises need you to confirm', () => {
    let s = startSession(plan, settings, 0)
    expect(s.steps[0].kind).toBe('warmup')
    expect(s.timer.status).toBe('running') // timed warm-up moves run hands-free
    s = tick(s, 41_000)
    expect(s.steps[s.index].kind).toBe('transition') // 5 sec to get into position
    expect(s.timer.status).toBe('running')
    s = tick(s, 46_000)
    expect(s.steps[s.index].exerciseId).toBe('leg-swings') // and on by itself again
    expect(s.timer.status).toBe('running')
    while (s.steps[s.index].kind === 'warmup' || s.steps[s.index].kind === 'transition') s = completeStep(s, 0)
    expect(s.steps[s.index].exerciseId).toBe('goblet-squat')
    expect(s.timer.status).toBe('idle') // reps wait for you
    s = completeStep(s, 0) // -> rest
    expect(s.steps[s.index].kind).toBe('rest')
    expect(s.timer.status).toBe('running')
    s = tick(s, 21_000)
    expect(s.steps[s.index].exerciseId).toBe('sl-rdl')
    // a timed hold that runs out stays on screen until confirmed
    while (s.steps[s.index].exerciseId !== 'wall-sit') s = completeStep(s, 21_000)
    s = { ...s, timer: startTimer(s.timer, 30_000) }
    s = tick(s, 200_000)
    expect(s.steps[s.index].exerciseId).toBe('wall-sit')
    expect(s.timer.status).toBe('done')
  })

  it('previous goes back, and summary reflects skips', () => {
    let s = startSession(plan, settings, 0)
    s = completeStep(s, 0)
    s = previousStep(s, 0)
    expect(s.index).toBe(0)
    expect(s.timer.status).toBe('running')
    while (s.index < s.steps.length) s = s.steps[s.index].exerciseId === 'plank' && s.steps[s.index].round === 2 ? skipStep(s, 0) : completeStep(s, 0)
    expect(summarise(s, 1_200_000)).toEqual({ status: 'partial', actualRounds: 1, durationSeconds: 1200 })
  })

  it('a fully done session is completed with all rounds', () => {
    let s = startSession(plan, settings, 0)
    while (s.index < s.steps.length) s = completeStep(s, 0)
    expect(summarise(s, 60_000)).toMatchObject({ status: 'completed', actualRounds: 2 })
  })
})

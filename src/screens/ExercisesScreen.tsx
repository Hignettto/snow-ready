// The exercise directory, and your changes to each plan (add or remove exercises).

import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { db } from '../data/db'
import { getCustom, saveCustom } from '../data/store'
import { isCustomised, PLAN_KEYS, slotOf, toggleExercise, type Customisations, type PlanKey } from '../engine/custom'
import type { ISODate } from '../engine/dates'
import { CATEGORY_NAMES, demoUrl, EXERCISES, type Category } from '../engine/exercises'
import { doseText, mobilitySession, strengthCircuit, type Prescribed } from '../engine/prescription'
import { LAST_DAY, phaseFor, PHASES, START } from '../engine/programme'
import { Diagram } from './Diagram'
import { MuscleMap } from './MuscleMap'
import { Header } from './ui'

/** The built-in exercises of a plan, as set for the current phase. */
function baseFor(key: PlanKey, today: ISODate): Prescribed[] {
  if (key === 'mobility') return mobilitySession('full', today)
  if (key === 'recovery') return mobilitySession('recovery', today)
  if (key === 'easy-mobility') return mobilitySession('gentle')
  const d = today < START ? START : today > LAST_DAY ? LAST_DAY : today
  const p = phaseFor(d)
  return strengthCircuit(p && p.maxRounds > 0 ? p : PHASES[4], 'ready')
}

const ADDABLE = Object.values(EXERCISES).filter((e) => e.category !== 'session')

export function ExercisesScreen({ today }: { today: ISODate }) {
  const custom = useLiveQuery(() => getCustom(db), [])
  const [plan, setPlan] = useState<PlanKey>('strength')
  const [cat, setCat] = useState<Category | 'all'>('all')
  if (!custom) return null

  const save = (c: Customisations) => saveCustom(db, c)
  const base = baseFor(plan, today)
  const baseSlots = new Set(base.map((p) => slotOf(p.exerciseId)))
  const removed = new Set(custom[plan]?.removed ?? [])
  const added = (custom[plan]?.added ?? []).filter((id) => EXERCISES[id] && !baseSlots.has(slotOf(id)))
  const keptCount = base.filter((p) => !removed.has(slotOf(p.exerciseId))).length + added.length
  const inPlan = (key: PlanKey, id: string) => {
    const b = new Set(baseFor(key, today).map((p) => slotOf(p.exerciseId)))
    return b.has(slotOf(id)) ? !(custom[key]?.removed ?? []).includes(slotOf(id)) : (custom[key]?.added ?? []).includes(id)
  }
  const toggle = (key: PlanKey, id: string) => {
    const b = new Set(baseFor(key, today).map((p) => slotOf(p.exerciseId)))
    const on = inPlan(key, id)
    if (on && countIn(key) <= 1) return alert('A plan needs at least one exercise.')
    void save(toggleExercise(custom, key, id, b.has(slotOf(id)), !on))
  }
  const countIn = (key: PlanKey) => {
    const b = baseFor(key, today)
    const r = new Set(custom[key]?.removed ?? [])
    const bs = new Set(b.map((p) => slotOf(p.exerciseId)))
    return b.filter((p) => !r.has(slotOf(p.exerciseId))).length + (custom[key]?.added ?? []).filter((id) => !bs.has(slotOf(id))).length
  }
  const list = ADDABLE.filter((e) => cat === 'all' || e.category === cat)

  return (
    <div className="screen">
      <Header title="Exercises" />

      <h2>Your plans</h2>
      <div className="card col">
        <select value={plan} onChange={(e) => setPlan(e.target.value as PlanKey)} aria-label="Plan to edit">
          {PLAN_KEYS.map((p) => (
            <option key={p.key} value={p.key}>
              {p.name}
              {isCustomised(custom, p.key) ? ' (changed)' : ''}
            </option>
          ))}
        </select>
        <ul className="plan-edit">
          {base.map((p) => {
            const off = removed.has(slotOf(p.exerciseId))
            return (
              <li key={p.exerciseId} className={off ? 'off' : ''}>
                <div className="grow">
                  <div className="exname">{p.name}</div>
                  <div className="muted small-print">{off ? 'Removed' : doseText(p)}</div>
                </div>
                <button className="small" onClick={() => toggle(plan, p.exerciseId)} disabled={!off && keptCount <= 1}>
                  {off ? 'Add back' : 'Remove'}
                </button>
              </li>
            )
          })}
          {added.map((id) => (
            <li key={id} className="added">
              <div className="grow">
                <div className="exname">{EXERCISES[id].name}</div>
                <div className="muted small-print">Added · {doseText(EXERCISES[id].dose)}</div>
              </div>
              <button className="small" onClick={() => toggle(plan, id)} disabled={keptCount <= 1}>
                Remove
              </button>
            </li>
          ))}
        </ul>
        {plan === 'strength' && <p className="small-print muted">Built-in exercises keep their phase progression. Exercises you add use a fixed dose and are lightened when you’re sore.</p>}
        <p className="small-print muted">Changes apply to sessions you start from now on. Logged workouts and progress aren’t affected.</p>
        {isCustomised(custom, plan) && (
          <button onClick={() => confirm('Reset this plan to the original exercises?') && save(Object.fromEntries(Object.entries(custom).filter(([k]) => k !== plan)))}>
            Reset to original
          </button>
        )}
      </div>

      <h2>All exercises</h2>
      <div className="chips" role="radiogroup" aria-label="Filter by type">
        {(['all', ...Object.keys(CATEGORY_NAMES).filter((c) => c !== 'session')] as (Category | 'all')[]).map((c) => (
          <button key={c} role="radio" aria-checked={cat === c} className={cat === c ? 'chip on' : 'chip'} onClick={() => setCat(c)}>
            {c === 'all' ? 'All' : CATEGORY_NAMES[c]}
          </button>
        ))}
      </div>
      <ul className="list">
        {list.map((e) => (
          <li key={e.id} className="dir">
            <details>
              <summary className="row">
                <div className="grow">
                  <div className="exname">{e.name}</div>
                  <div className="muted small-print">
                    {CATEGORY_NAMES[e.category]} · {e.equipment}
                  </div>
                </div>
                <span className="chev" aria-hidden="true">
                  ▾
                </span>
              </summary>
              <div className="col how">
                <Diagram id={e.id} />
                <MuscleMap id={e.id} />
                <ul className="cues">
                  {e.cues.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                  {e.easier && <li className="muted">Easier: {e.easier}</li>}
                </ul>
                <a className="demo" href={demoUrl(e)} target="_blank" rel="noreferrer">
                  ▶ Watch a video demo
                </a>
                <h3>In plans</h3>
                <div className="chips">
                  {PLAN_KEYS.map((p) => {
                    const on = inPlan(p.key, e.id)
                    return (
                      <button key={p.key} className={on ? 'chip on' : 'chip'} aria-pressed={on} onClick={() => toggle(p.key, e.id)}>
                        {on ? '✓ ' : '+ '}
                        {p.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  )
}

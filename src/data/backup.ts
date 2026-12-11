// Backup file (JSON): export, careful import, and undo of the last import.

import { cleanCustom, type Customisations } from '../engine/custom'
import { isISODate } from '../engine/dates'
import { baseType, CAMP_DATES, type Swaps } from '../engine/programme'
import type { Log, SnowDB } from './db'
import { DEFAULT_SETTINGS, getCustom, getSettings, getSwaps, type Settings } from './store'

export const APP_NAME = 'snow-ready'
export const EXPORT_VERSION = 1

export interface Backup {
  app: string
  exportVersion: number
  exportedAt: string
  logs: Log[]
  swaps: Swaps
  settings: Settings
  /** Added in v1.1; older backups have none. */
  custom?: Customisations
}

export class ImportError extends Error {}

export async function makeBackup(db: SnowDB, now = new Date()): Promise<Backup> {
  return {
    app: APP_NAME,
    exportVersion: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    logs: await db.logs.toArray(),
    swaps: await getSwaps(db),
    settings: await getSettings(db),
    custom: await getCustom(db),
  }
}

const STATUSES = ['completed', 'partial', 'skipped', 'tennis']
const TYPES = ['strength', 'mobility', 'recovery', 'rest', 'easy-mobility', 'ride-am', 'ride-pm']
const READY = ['ready', 'sore', 'exhausted', 'pain', null]
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : d)

function checkLog(x: unknown, i: number): Log {
  const l = x as Record<string, unknown>
  if (!l || typeof l !== 'object') throw new ImportError(`Log ${i + 1} is not valid.`)
  if (!isISODate(l.date)) throw new ImportError(`Log ${i + 1} has an invalid date.`)
  if (!STATUSES.includes(l.status as string)) throw new ImportError(`Log for ${l.date} has an unknown status.`)
  if (!TYPES.includes(l.type as string)) throw new ImportError(`Log for ${l.date} has an unknown session type.`)
  return {
    date: l.date,
    status: l.status as Log['status'],
    type: l.type as Log['type'],
    plannedRounds: num(l.plannedRounds),
    actualRounds: num(l.actualRounds),
    readiness: READY.includes(l.readiness as string) ? (l.readiness as Log['readiness']) : null,
    durationSeconds: num(l.durationSeconds),
    completedAt: num(l.completedAt),
    notes: typeof l.notes === 'string' ? l.notes.slice(0, 2000) : '',
  }
}

function checkSwaps(x: unknown): Swaps {
  if (x == null) return {}
  if (typeof x !== 'object' || Array.isArray(x)) throw new ImportError('The swaps in this backup are not valid.')
  const out: Swaps = {}
  for (const [k, v] of Object.entries(x)) {
    if (!CAMP_DATES.includes(k) || typeof v !== 'string' || !CAMP_DATES.includes(v)) throw new ImportError('The swaps in this backup are not valid.')
    out[k] = v
  }
  return out
}

/** Checks a backup file. Also accepts the old prototype format {done, swap}. */
export function parseBackup(text: string, now = Date.now()): Backup {
  let raw: Record<string, unknown>
  try {
    raw = JSON.parse(text)
  } catch {
    throw new ImportError('This file is not a valid backup (it is not JSON).')
  }
  if (!raw || typeof raw !== 'object') throw new ImportError('This file is not a Snow Ready backup.')

  // Prototype format: { done: { "2026-12-10": true }, swap: {...} }
  if (raw.app === undefined && raw.done && typeof raw.done === 'object') {
    const logs: Log[] = Object.entries(raw.done as Record<string, unknown>)
      .filter(([d, v]) => CAMP_DATES.includes(d) && v === true)
      .map(([date]) => ({ date, status: 'completed', type: baseType(date), plannedRounds: 0, actualRounds: 0, readiness: null, durationSeconds: 0, completedAt: now, notes: 'Imported from prototype' }))
    return { app: APP_NAME, exportVersion: EXPORT_VERSION, exportedAt: new Date(now).toISOString(), logs, swaps: {}, settings: DEFAULT_SETTINGS }
  }

  if (raw.app !== APP_NAME) throw new ImportError('This file is not a Snow Ready backup.')
  const v = raw.exportVersion
  if (typeof v !== 'number' || v < 1) throw new ImportError('This backup has no valid version number.')
  if (v > EXPORT_VERSION) throw new ImportError('This backup was made by a newer version of the app. Update the app and try again.')
  if (!Array.isArray(raw.logs)) throw new ImportError('This backup is missing its workout logs.')
  const logs = raw.logs.map(checkLog)
  if (new Set(logs.map((l) => l.date)).size !== logs.length) throw new ImportError('This backup has two logs for the same day.')
  const s = (raw.settings ?? {}) as Record<string, unknown>
  const settings: Settings = {
    restSeconds: num(s.restSeconds, DEFAULT_SETTINGS.restSeconds) || DEFAULT_SETTINGS.restSeconds,
    roundRestSeconds: num(s.roundRestSeconds, DEFAULT_SETTINGS.roundRestSeconds) || DEFAULT_SETTINGS.roundRestSeconds,
    sound: typeof s.sound === 'boolean' ? s.sound : true,
  }
  return { app: APP_NAME, exportVersion: EXPORT_VERSION, exportedAt: String(raw.exportedAt ?? ''), logs, swaps: checkSwaps(raw.swaps), settings, custom: cleanCustom(raw.custom) }
}

/**
 * Replaces this phone's data with the backup. The current data is kept first,
 * so "Undo import" can put it back.
 */
export async function restoreBackup(db: SnowDB, b: Backup): Promise<void> {
  const before = await makeBackup(db)
  await db.transaction('rw', [db.logs, db.meta], async () => {
    await db.meta.put({ key: 'preImport', value: before })
    await writeAll(db, b)
  })
}

async function writeAll(db: SnowDB, b: Backup) {
  await db.logs.clear()
  await db.logs.bulkAdd(b.logs)
  await db.meta.put({ key: 'swaps', value: b.swaps })
  await db.meta.put({ key: 'settings', value: b.settings })
  await db.meta.put({ key: 'custom', value: b.custom ?? {} })
}

export async function hasUndoImport(db: SnowDB) {
  return !!(await db.meta.get('preImport'))
}

export async function undoImport(db: SnowDB): Promise<boolean> {
  const prev = (await db.meta.get('preImport'))?.value as Backup | undefined
  if (!prev) return false
  await db.transaction('rw', [db.logs, db.meta], async () => {
    await writeAll(db, prev)
    await db.meta.delete('preImport')
  })
  return true
}

export const backupFileName = (today: string) => `snow-ready-backup-${today}.json`

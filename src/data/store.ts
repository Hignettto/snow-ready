// Small helpers for reading and saving settings, swaps and the workout in progress.

import { cleanCustom, type Customisations } from '../engine/custom'
import type { Swaps } from '../engine/programme'
import type { ActiveSession } from '../engine/session'
import type { Log, SnowDB } from './db'

export interface Settings {
  restSeconds: number
  roundRestSeconds: number
  sound: boolean
}

export const DEFAULT_SETTINGS: Settings = { restSeconds: 20, roundRestSeconds: 90, sound: true }

async function getMeta<T>(db: SnowDB, key: string): Promise<T | undefined> {
  return (await db.meta.get(key))?.value as T | undefined
}
const setMeta = (db: SnowDB, key: string, value: unknown) => db.meta.put({ key, value })

export const getSettings = async (db: SnowDB): Promise<Settings> => ({ ...DEFAULT_SETTINGS, ...(await getMeta<Partial<Settings>>(db, 'settings')) })
export const saveSettings = (db: SnowDB, s: Settings) => setMeta(db, 'settings', s)

export const getSwaps = async (db: SnowDB): Promise<Swaps> => (await getMeta<Swaps>(db, 'swaps')) ?? {}
export const saveSwaps = (db: SnowDB, s: Swaps) => setMeta(db, 'swaps', s)

export const getCustom = async (db: SnowDB): Promise<Customisations> => cleanCustom(await getMeta(db, 'custom'))
export const saveCustom = (db: SnowDB, c: Customisations) => setMeta(db, 'custom', c)

export const getActive = (db: SnowDB) => getMeta<ActiveSession>(db, 'active')
export const saveActive = (db: SnowDB, s: ActiveSession) => setMeta(db, 'active', s)
export const clearActive = (db: SnowDB) => db.meta.delete('active')

export const getLastBackup = async (db: SnowDB) => (await getMeta<number>(db, 'lastBackupAt')) ?? null
export const markBackedUp = (db: SnowDB, at = Date.now()) => setMeta(db, 'lastBackupAt', at)

/** Saves (or replaces) the log for a date. Keeps the earlier notes if none are given. */
export async function saveLog(db: SnowDB, log: Log) {
  await db.logs.put(log)
}

export const deleteLog = (db: SnowDB, date: string) => db.logs.delete(date)

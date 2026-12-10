// The on-phone database (IndexedDB, via the Dexie library).
// One log per date, so finishing a day twice can never double count.

import Dexie, { type EntityTable } from 'dexie'
import type { ISODate } from '../engine/dates'
import type { Readiness } from '../engine/prescription'
import type { SessionType } from '../engine/programme'
import type { LogStatus } from '../engine/session'

export interface Log {
  date: ISODate
  status: LogStatus
  type: SessionType
  plannedRounds: number
  actualRounds: number
  readiness: Readiness | null
  durationSeconds: number
  completedAt: number
  notes: string
}

export interface Meta {
  key: string
  value: unknown
}

export class SnowDB extends Dexie {
  logs!: EntityTable<Log, 'date'>
  meta!: EntityTable<Meta, 'key'>

  constructor(name = 'snow-ready') {
    super(name)
    this.version(1).stores({ logs: 'date', meta: 'key' })
  }
}

export const db = new SnowDB()

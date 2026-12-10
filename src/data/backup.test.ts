import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { hasUndoImport, ImportError, makeBackup, parseBackup, restoreBackup, undoImport } from './backup'
import { SnowDB, type Log } from './db'
import { getCustom, getSwaps, saveCustom, saveLog, saveSwaps } from './store'

const log = (date: string, status: Log['status'] = 'completed'): Log => ({
  date, status, type: 'strength', plannedRounds: 2, actualRounds: 2, readiness: 'ready', durationSeconds: 1200, completedAt: 1, notes: '',
})

describe('logs', () => {
  it('completing the same day twice does not double count', async () => {
    const db = new SnowDB('t1')
    await saveLog(db, log('2026-12-11'))
    await saveLog(db, log('2026-12-11'))
    expect(await db.logs.count()).toBe(1)
  })
})

describe('backup', () => {
  it('round trips', async () => {
    const db = new SnowDB('t2')
    await saveLog(db, log('2026-12-11'))
    await saveLog(db, log('2026-12-12', 'partial'))
    await saveSwaps(db, { '2026-12-14': '2026-12-15', '2026-12-15': '2026-12-14' })
    await saveCustom(db, { strength: { removed: ['plank'], added: ['glute-bridge'] } })
    const text = JSON.stringify(await makeBackup(db))

    const db2 = new SnowDB('t3')
    await restoreBackup(db2, parseBackup(text))
    expect(await db2.logs.toArray()).toEqual(await db.logs.toArray())
    expect(await getSwaps(db2)).toEqual({ '2026-12-14': '2026-12-15', '2026-12-15': '2026-12-14' })
    expect(await getCustom(db2)).toEqual({ strength: { removed: ['plank'], added: ['glute-bridge'] } })
  })

  it('backups made before plan customisation still import with logs intact', async () => {
    const old = { app: 'snow-ready', exportVersion: 1, exportedAt: '', logs: [log('2026-12-11')], swaps: {}, settings: { restSeconds: 20, roundRestSeconds: 90, sound: true } }
    const db = new SnowDB('t5')
    await restoreBackup(db, parseBackup(JSON.stringify(old)))
    expect(await db.logs.count()).toBe(1)
    expect(await getCustom(db)).toEqual({})
  })

  it('rejects malformed files without touching data', async () => {
    for (const bad of ['nope', '{}', '{"app":"snow-ready","exportVersion":1}', '{"app":"snow-ready","exportVersion":1,"logs":[{"date":"2026-13-40","status":"completed","type":"strength"}]}', '{"app":"snow-ready","exportVersion":9,"logs":[]}']) {
      expect(() => parseBackup(bad)).toThrow(ImportError)
    }
  })

  it('import can be undone', async () => {
    const db = new SnowDB('t4')
    await saveLog(db, log('2026-12-11'))
    await restoreBackup(db, parseBackup(JSON.stringify({ app: 'snow-ready', exportVersion: 1, logs: [] })))
    expect(await db.logs.count()).toBe(0)
    expect(await hasUndoImport(db)).toBe(true)
    await undoImport(db)
    expect(await db.logs.count()).toBe(1)
  })

  it('accepts the old prototype format', () => {
    const b = parseBackup(JSON.stringify({ done: { '2026-12-10': true, '1999-01-01': true }, swap: {} }))
    expect(b.logs.map((l) => l.date)).toEqual(['2026-12-10'])
  })
})

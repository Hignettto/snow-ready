// Settings, plus backup and restore. Data only lives on this phone,
// so a regular backup is the only protection against losing it.

import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import { backupFileName, hasUndoImport, makeBackup, parseBackup, restoreBackup, undoImport } from '../data/backup'
import { db } from '../data/db'
import { getLastBackup, getSettings, markBackedUp, saveSettings } from '../data/store'
import { todayISO } from '../engine/dates'
import { Header, Seg } from './ui'

/** On iPhone this opens the share sheet ("Save to Files"). Elsewhere it downloads. */
async function saveFile(file: File): Promise<boolean> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return true
    } catch (e) {
      if ((e as Error).name === 'AbortError') return false
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return true
}

export function SettingsScreen({ storageWarning }: { storageWarning: string }) {
  const settings = useLiveQuery(() => getSettings(db), [])
  const last = useLiveQuery(() => getLastBackup(db), [])
  const canUndo = useLiveQuery(() => hasUndoImport(db), [])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  if (!settings) return null

  const run = async (job: () => Promise<string | void>) => {
    setMessage('')
    setError('')
    try {
      const m = await job()
      if (m) setMessage(m)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const exportJson = () =>
    run(async () => {
      const b = await makeBackup(db)
      const file = new File([JSON.stringify(b, null, 1)], backupFileName(todayISO()), { type: 'application/json' })
      if (!(await saveFile(file))) return
      await markBackedUp(db)
      return `Backup saved (${b.logs.length} logged days).`
    })

  const importJson = (file: File) =>
    run(async () => {
      const b = parseBackup(await file.text())
      if (!confirm(`Restore this backup?\n\nIt has ${b.logs.length} logged days. Your current data will be replaced, but you can undo this.`)) return
      await restoreBackup(db, b)
      return 'Backup restored.'
    })

  return (
    <div className="screen">
      <Header title="Settings" />

      <h2>Workout</h2>
      <div className="card col">
        <h3>Rest between exercises</h3>
        <Seg label="Rest between exercises" value={settings.restSeconds} onChange={(v) => saveSettings(db, { ...settings, restSeconds: v })} options={[15, 20, 30].map((n) => ({ value: n, label: `${n} s` }))} />
        <h3>Rest between rounds</h3>
        <Seg label="Rest between rounds" value={settings.roundRestSeconds} onChange={(v) => saveSettings(db, { ...settings, roundRestSeconds: v })} options={[60, 90, 120].map((n) => ({ value: n, label: `${n} s` }))} />
        <h3>Sound and vibration</h3>
        <Seg label="Sound" value={settings.sound ? 'on' : 'off'} onChange={(v) => saveSettings(db, { ...settings, sound: v === 'on' })} options={[{ value: 'on', label: 'On' }, { value: 'off', label: 'Off' }]} />
        <p className="small-print muted">A beep when a rest or timed hold ends. Turn your silent switch off to hear it. Timers always show on screen too.</p>
      </div>

      <h2>Backup</h2>
      <div className="card col">
        <p className="small-print">
          Your progress is saved only on this phone, in this app. Clearing Safari data or deleting the app removes it. Last backup:{' '}
          <strong>{last ? new Date(last).toLocaleDateString('en-GB') : 'never'}</strong>.
        </p>
        <button className="primary" onClick={exportJson}>
          Export backup
        </button>
        <button onClick={() => fileInput.current?.click()}>Restore from backup…</button>
        {canUndo && (
          <button onClick={() => run(async () => ((await undoImport(db)) ? 'Import undone. Your previous data is back.' : undefined))}>
            Undo last restore
          </button>
        )}
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) importJson(f)
          }}
        />
        {message && <p className="ok">{message}</p>}
        {error && <p className="error">{error}</p>}
        {storageWarning && <p className="error">{storageWarning}</p>}
      </div>

      <h2>About</h2>
      <p className="small-print muted">
        43-day plan from 10 Dec 2026 to 21 Jan 2027, flying out that evening. Equipment: one 10 kg kettlebell, a wall, the floor. Never train through sharp or joint pain.
      </p>
    </div>
  )
}

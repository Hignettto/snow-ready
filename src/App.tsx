// Top level: tab bar, the guided workout, and the workout-in-progress check.

import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { db } from './data/db'
import { clearActive, getActive, getCustom, getSettings, getSwaps, saveActive } from './data/store'
import { todayISO, type ISODate } from './engine/dates'
import { planSession, type Readiness } from './engine/prescription'
import { sessionType, type SessionType } from './engine/programme'
import { startSession } from './engine/session'
import { CalendarScreen } from './screens/CalendarScreen'
import { ExercisesScreen } from './screens/ExercisesScreen'
import { GuidedScreen } from './screens/GuidedScreen'
import { HistoryScreen } from './screens/HistoryScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { TodayScreen } from './screens/TodayScreen'

type Tab = 'today' | 'calendar' | 'exercises' | 'history' | 'settings'
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Today', icon: '🏂' },
  { id: 'calendar', label: 'Calendar', icon: '📅' },
  { id: 'exercises', label: 'Exercises', icon: '🏋️' },
  { id: 'history', label: 'History', icon: '📈' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
]

/** Today's date, updated if the app is left open past midnight. */
function useToday() {
  const [today, setToday] = useState(todayISO())
  useEffect(() => {
    const check = () => setToday(todayISO())
    const id = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return today
}

export default function App() {
  const today = useToday()
  const [tab, setTab] = useState<Tab>('today')
  const [guiding, setGuiding] = useState(false)
  const [storageWarning, setStorageWarning] = useState('')
  const active = useLiveQuery(async () => (await getActive(db)) ?? null, [])
  const settings = useLiveQuery(() => getSettings(db), [])

  useEffect(() => {
    db.open().catch(() => setStorageWarning('This browser is not letting the app save data (private browsing?). Progress will not be kept.'))
    // Ask the browser not to clear our data when space is low.
    void navigator.storage?.persist?.().catch(() => {})
  }, [])

  if (active === undefined || !settings) return <div className="screen">Loading…</div>

  if (guiding && active) {
    return <GuidedScreen key={active.startedAt} initial={active} sound={settings.sound} onClose={() => setGuiding(false)} />
  }

  const start = async (date: ISODate, readiness: Readiness, rounds: number, type?: SessionType) => {
    const swaps = await getSwaps(db)
    const plan = planSession(date, type ?? sessionType(date, swaps), readiness, rounds, await getCustom(db))
    try {
      await saveActive(db, startSession(plan, settings, Date.now()))
      setGuiding(true)
    } catch {
      setStorageWarning('Could not save the workout. Your phone may be out of storage.')
    }
  }
  const resume = () => setGuiding(true)

  return (
    <>
      <main className="main">
        {storageWarning && <p className="error center">{storageWarning}</p>}
        {tab === 'today' && <TodayScreen today={today} active={active} onStart={start} onResume={resume} onDiscard={() => clearActive(db)} onBackup={() => setTab('settings')} />}
        {tab === 'calendar' && <CalendarScreen today={today} activeDate={active?.date ?? null} onStart={start} onResume={resume} />}
        {tab === 'exercises' && <ExercisesScreen today={today} />}
        {tab === 'history' && <HistoryScreen today={today} />}
        {tab === 'settings' && <SettingsScreen storageWarning={storageWarning} />}
      </main>
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => { setTab(t.id); window.scrollTo(0, 0) }}>
            <span aria-hidden="true">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </>
  )
}

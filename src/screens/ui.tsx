// Small shared pieces of screen layout.

import type { ReactNode } from 'react'

export function Header({ title, sub, onBack }: { title: string; sub?: ReactNode; onBack?: () => void }) {
  return (
    <header className="header">
      {onBack && (
        <button className="back" onClick={onBack} aria-label="Back">
          ‹
        </button>
      )}
      <div className="grow">
        <h1>{title}</h1>
        {sub && <div className="muted">{sub}</div>}
      </div>
    </header>
  )
}

export function Seg<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { value: T; label: string; disabled?: boolean }[]
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          role="radio"
          aria-checked={o.value === value}
          className={o.value === value ? 'on' : ''}
          disabled={o.disabled}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className="overlay" role="dialog" aria-modal="true">
      <div className="sheet">{children}</div>
    </div>
  )
}

export const STATUS_LABEL = {
  completed: 'Completed',
  partial: 'Partly done',
  skipped: 'Skipped',
  tennis: 'Tennis instead',
} as const

export const minutesText = (sec: number) => (sec < 60 ? `${sec} sec` : `${Math.round(sec / 60)} min`)

import { X } from 'lucide-react'
import { Link, Navigate } from 'react-router'
import { EQUIPMENT, FOCUS } from '../data/catalog'
import { buildSession, formatAmount } from '../lib/session'
import { useSettings } from '../store/settings'

/** Lists the chosen session. The player (phase 4) replaces this screen. */
export function SessionScreen() {
  const { equipment, focus } = useSettings()
  if (!focus.length) return <Navigate to="/latihan" replace />

  const exercises = buildSession(equipment, focus)

  return (
    <main className="pt-safe mx-auto min-h-dvh max-w-lg px-gutter pb-8">
      <div className="mb-6 flex items-start gap-2">
        <Link
          to="/latihan"
          aria-label="Tutup sesi"
          className="-mt-2 -ml-3 flex size-touch shrink-0 items-center justify-center text-muted"
        >
          <X size={22} aria-hidden />
        </Link>
        <div>
          <h1 className="font-display text-[32px] leading-none font-bold uppercase">Sesi latihan</h1>
          <p className="mt-1.5 text-sm text-muted">
            {EQUIPMENT[equipment]} • {focus.map((f) => FOCUS[f].label).join(', ')} •{' '}
            {exercises.length} senaman
          </p>
        </div>
      </div>
      <ol className="space-y-2.5">
        {exercises.map((e, i) => (
          <li
            key={e.id}
            className="flex items-center gap-3 rounded-card border border-line bg-card p-3"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-accent-soft font-display text-lg font-semibold text-accent">
              {i + 1}
            </span>
            <span>
              <span className="block font-medium">{e.name}</span>
              <span className="block text-sm text-muted">{formatAmount(e)}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-center text-sm text-muted">
        Pemain latihan akan dibina dalam Fasa 4.
      </p>
    </main>
  )
}

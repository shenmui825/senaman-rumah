import { Check, X } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { Button } from '../components/Button'
import { ProgressBar } from '../components/ProgressBar'
import { EQUIPMENT } from '../data/catalog'
import { focusLabel } from '../lib/plan'
import { estimateSession, formatAmount, getExercise } from '../lib/session'
import { usePlan } from '../store/plan'
import { useSessions, type SessionKey } from '../store/sessions'

/** Interim checklist. The player (phase 4) replaces it and uses the same store. */
export function SessionScreen() {
  const key = useParams().key as SessionKey
  const navigate = useNavigate()
  const session = useSessions((s) => s.active[key])
  const { moveTo, clear } = useSessions()
  const completeDay = usePlan((s) => s.completeDay)

  const home = key === 'quick' ? '/latihan' : '/pelan'
  if (!session) return <Navigate to={home} replace />

  const { items, position, focus, equipment, level, day } = session
  const current = items[position]
  const sets = items[0].sets
  const perSet = items.length / sets

  const finishItem = () => {
    if (position + 1 < items.length) return moveTo(key, position + 1)
    if (day) completeDay(level, day, { focus, ...estimateSession(items, level) })
    navigate(home, { replace: true })
    clear(key)
  }

  return (
    <main className="pt-safe mx-auto min-h-dvh max-w-lg px-gutter pb-28">
      <div className="mb-5 flex items-start gap-2">
        <Link
          to={home}
          aria-label="Tutup sesi"
          className="-mt-2 -ml-3 flex size-touch shrink-0 items-center justify-center text-muted"
        >
          <X size={22} aria-hidden />
        </Link>
        <div className="flex-1">
          <h1 className="font-display text-[32px] leading-none font-bold uppercase">
            {day ? `Hari ${day}` : 'Sesi latihan'}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {focusLabel(focus)} • {EQUIPMENT[equipment]}
          </p>
          <ProgressBar value={position / items.length} label="Progres sesi" className="mt-3" />
        </div>
      </div>

      {Array.from({ length: sets }, (_, set) => (
        <section key={set} className="mb-5">
          <h2 className="mb-2 font-display text-lg font-semibold text-muted uppercase">
            Set {set + 1} / {sets}
          </h2>
          <ol className="space-y-2">
            {items.slice(set * perSet, (set + 1) * perSet).map((item, i) => {
              const index = set * perSet + i
              const done = index < position
              return (
                <li
                  key={item.exerciseId}
                  className={`flex items-center gap-3 rounded-card border p-3 ${
                    item === current ? 'border-accent bg-accent-card' : 'border-line bg-card'
                  }`}
                >
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-control font-display text-lg font-semibold ${
                      done ? 'bg-accent text-accent-ink' : 'bg-accent-soft text-accent'
                    }`}
                  >
                    {done ? <Check size={18} strokeWidth={3} aria-label="Siap" /> : index + 1}
                  </span>
                  <span>
                    <span className="block font-medium">{getExercise(item.exerciseId)?.name}</span>
                    <span className="block text-sm text-muted">{formatAmount(item)}</span>
                  </span>
                </li>
              )
            })}
          </ol>
        </section>
      ))}

      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto max-w-lg px-gutter py-3">
          <Button className="h-12 w-full" onClick={finishItem}>
            <Check size={18} strokeWidth={3} aria-hidden />
            {position + 1 < items.length ? 'Tandakan siap' : 'Tamatkan sesi'}
          </Button>
        </div>
      </div>
    </main>
  )
}

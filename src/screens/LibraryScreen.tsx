import { Bookmark, ChevronLeft, ChevronRight, SquarePen } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import { EQUIPMENT, FOCUS, FOCUS_IDS } from '../data/catalog'
import { EXERCISES } from '../data/exercises'
import { focusLabel } from '../lib/plan'
import { usePersonal } from '../store/personal'

const FILTERS = [
  { id: '', label: 'Semua' },
  { id: 'kegemaran', label: 'Kegemaran' },
  ...FOCUS_IDS.map((id) => ({ id, label: FOCUS[id].label })),
]

export function LibraryScreen() {
  const { favourites, notes } = usePersonal()
  // In the address, so coming back from an exercise keeps the filter.
  const [params, setParams] = useSearchParams()
  const filter = params.get('tapis') ?? ''

  const chosen = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    chosen.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [filter])

  const shown = EXERCISES.filter(({ id, focus }) =>
    filter === 'kegemaran'
      ? favourites.includes(id)
      : !filter || (focus as string[]).includes(filter),
  )

  return (
    <>
      <header className="mb-4 flex items-start">
        <Link
          to="/latihan"
          aria-label="Kembali"
          className="-mt-1.5 -ml-3 flex size-touch shrink-0 items-center justify-center text-muted"
        >
          <ChevronLeft size={26} aria-hidden />
        </Link>
        <div>
          <h1 className="font-display text-[32px] leading-none font-bold uppercase">
            Senarai senaman
          </h1>
          <p aria-live="polite" className="mt-1.5 text-sm text-muted">
            {shown.length} senaman
          </p>
        </div>
      </header>

      <div
        role="group"
        aria-label="Tapis senaman"
        className="-mx-gutter flex gap-2 overflow-x-auto px-gutter py-1 [scrollbar-width:none]"
      >
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            ref={filter === id ? chosen : undefined}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setParams(id ? { tapis: id } : {}, { replace: true })}
            className={`min-h-touch shrink-0 cursor-pointer rounded-full border px-4 text-sm ${
              filter === id
                ? 'border-accent bg-accent font-semibold text-accent-ink'
                : 'border-line bg-card text-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {shown.length ? (
        <ul className="mt-4 space-y-2.5">
          {shown.map(({ id, name, equipment, focus }) => (
            <li key={id}>
              <Link
                to={`/latihan/senaman/${id}`}
                className="flex min-h-16 items-center gap-3 rounded-card border border-line bg-card px-4 py-3 active:bg-track"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{name}</span>
                  <span className="text-[13px] text-muted">
                    {EQUIPMENT[equipment]} • {focusLabel(focus)}
                  </span>
                </span>
                {notes[id] && <SquarePen size={16} className="text-muted" aria-label="Ada nota" />}
                {favourites.includes(id) && (
                  <Bookmark
                    size={18}
                    fill="currentColor"
                    className="text-accent"
                    aria-label="Kegemaran"
                  />
                )}
                <ChevronRight size={18} className="text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-center text-sm text-muted">
          Belum ada kegemaran. Buka satu senaman dan tekan ikon penanda buku untuk menyimpannya di
          sini.
        </p>
      )}
    </>
  )
}

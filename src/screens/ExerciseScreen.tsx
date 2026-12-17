import { Bookmark, ChevronLeft, Play } from 'lucide-react'
import type { ReactNode } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { Card } from '../components/Card'
import { MuscleMap } from '../components/detail/MuscleMap'
import { NoteCard } from '../components/detail/NoteCard'
import { DumbbellIcon, MuscleIcon } from '../components/icons'
import { EQUIPMENT, MUSCLES, type Muscle } from '../data/catalog'
import { focusLabel } from '../lib/plan'
import { getExercise } from '../lib/session'
import { usePersonal } from '../store/personal'

const LIST = '/latihan/senarai'

/** "Kuadrisep, glut, hamstring" */
const listMuscles = (muscles: Muscle[]) =>
  muscles.map((m, i) => (i ? MUSCLES[m].toLowerCase() : MUSCLES[m])).join(', ')

export function ExerciseScreen() {
  const exercise = getExercise(useParams().id!)
  const navigate = useNavigate()
  const firstPage = useLocation().key === 'default'
  const { favourites, toggleFavourite } = usePersonal()

  if (!exercise) return <Navigate to={LIST} replace />

  const { id, name, equipment, focus, primary, secondary, preparation, tips, videoUrl } = exercise
  const favourite = favourites.includes(id)

  return (
    <>
      <header className="mb-5 flex items-start">
        <button
          type="button"
          onClick={() => (firstPage ? navigate(LIST, { replace: true }) : navigate(-1))}
          aria-label="Kembali"
          className="-mt-1.5 -ml-3 flex size-touch shrink-0 cursor-pointer items-center justify-center text-muted"
        >
          <ChevronLeft size={26} aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[28px] leading-none font-bold uppercase">{name}</h1>
          <p className="mt-1.5 text-[13px] text-muted uppercase">
            Latihan {focusLabel(focus)} / {EQUIPMENT[equipment]}
          </p>
        </div>
        <button
          type="button"
          onClick={() => toggleFavourite(id)}
          aria-pressed={favourite}
          aria-label="Kegemaran"
          className={`-mt-1.5 -mr-3 flex size-touch shrink-0 cursor-pointer items-center justify-center ${
            favourite ? 'text-accent' : 'text-muted'
          }`}
        >
          <Bookmark size={24} fill={favourite ? 'currentColor' : 'none'} aria-hidden />
        </button>
      </header>

      <div className="space-y-3.5">
        <Card>
          <h2 className="mb-4 flex items-center justify-center gap-2 font-display text-lg leading-none font-semibold text-muted uppercase">
            <span className="size-2 rounded-full bg-muscle" aria-hidden />
            Peta otot sasaran
          </h2>
          <MuscleMap exercise={exercise} />
          {videoUrl && (
            <a
              href={videoUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 flex min-h-touch items-center justify-center gap-2 rounded-control bg-accent font-display text-lg font-bold text-accent-ink uppercase"
            >
              <Play size={16} fill="currentColor" aria-hidden />
              Tonton video
            </a>
          )}
        </Card>

        <NoteCard id={id} />

        <div className="grid grid-cols-2 gap-3">
          <Fact icon={<DumbbellIcon size={18} className="text-accent" />} title="Peralatan">
            {EQUIPMENT[equipment]}
          </Fact>
          <Fact icon={<MuscleIcon size={18} className="text-muscle" />} title="Otot sasaran">
            {listMuscles(primary)}
            {secondary.length > 0 && (
              <span className="mt-1 block text-xs font-normal text-muted">
                Sokongan: {listMuscles(secondary).toLowerCase()}
              </span>
            )}
          </Fact>
        </div>
      </div>

      <Heading>Persediaan</Heading>
      <Card>
        <ol className="list-decimal space-y-2.5 pl-5 text-sm leading-relaxed">
          {preparation.map((step) => (
            <li key={step} className="pl-1">
              {step}
            </li>
          ))}
        </ol>
      </Card>

      <Heading>Tip jurulatih</Heading>
      <Card>
        <ul className="list-disc space-y-2.5 pl-5 text-sm leading-relaxed marker:text-warn">
          {tips.map((tip) => (
            <li key={tip} className="pl-1">
              {tip}
            </li>
          ))}
        </ul>
      </Card>
    </>
  )
}

const Heading = ({ children }: { children: string }) => (
  <h2 className="mt-6 mb-2.5 font-display text-2xl leading-none font-bold uppercase">{children}</h2>
)

function Fact({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Card className="!p-3.5">
      <h2 className="flex items-center gap-2 font-display text-base leading-none font-semibold text-muted uppercase">
        <span aria-hidden>{icon}</span>
        {title}
      </h2>
      <p className="mt-2 text-sm leading-snug font-medium">{children}</p>
    </Card>
  )
}

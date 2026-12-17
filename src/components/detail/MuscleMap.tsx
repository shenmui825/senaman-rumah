import Model from 'react-body-highlighter'
import { MUSCLES } from '../../data/catalog'
import type { Exercise } from '../../data/exercises'

const SUPPORT = 'color-mix(in srgb, var(--color-muscle) 45%, var(--color-figure))'
// The library picks a colour by how often a muscle is worked: once, then twice.
const COLORS = [SUPPORT, 'var(--color-muscle)']

const VIEWS = [
  { type: 'anterior', side: 'front', label: 'Depan' },
  { type: 'posterior', side: 'back', label: 'Belakang' },
] as const

const names = (muscles: Exercise['primary']) => muscles.map((m) => MUSCLES[m]).join(', ')

export function MuscleMap({ exercise }: { exercise: Exercise }) {
  const { name, primary, secondary, muscleArt } = exercise
  const data = [
    { name, muscles: primary, frequency: 2 },
    { name, muscles: secondary, frequency: 1 },
  ]
  return (
    <>
      <div
        role="img"
        aria-label={`Otot utama: ${names(primary)}.${
          secondary.length ? ` Otot sokongan: ${names(secondary)}.` : ''
        }`}
        className="flex justify-evenly"
      >
        {VIEWS.map(({ type, side, label }) => (
          <figure key={type} className={muscleArt ? 'w-32' : 'w-28'}>
            {muscleArt ? (
              <img src={import.meta.env.BASE_URL + muscleArt[side]} alt="" className="w-full" />
            ) : (
              <Model
                type={type}
                data={data}
                bodyColor="var(--color-figure)"
                highlightedColors={COLORS}
              />
            )}
            <figcaption className="mt-2 text-center font-display text-base font-semibold text-muted uppercase">
              {label}
            </figcaption>
          </figure>
        ))}
      </div>
      {secondary.length > 0 && (
        <p className="mt-3 flex justify-center gap-5 text-xs text-muted" aria-hidden>
          <Key color={COLORS[1]}>Utama</Key>
          <Key color={COLORS[0]}>Sokongan</Key>
        </p>
      )}
    </>
  )
}

function Key({ color, children }: { color: string; children: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="size-2.5 rounded-full" style={{ background: color }} />
      {children}
    </span>
  )
}

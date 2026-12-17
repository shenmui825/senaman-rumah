import bodyMap from '../../data/body-map.json'
import { MUSCLES, type Muscle } from '../../data/catalog'
import type { Exercise } from '../../data/exercises'

const VIEWS = [
  { side: 'front', label: 'Depan' },
  { side: 'back', label: 'Belakang' },
] as const

const names = (muscles: Muscle[]) => muscles.map((m) => MUSCLES[m]).join(', ')

export function MuscleMap({ exercise }: { exercise: Exercise }) {
  const { primary, secondary } = exercise
  const color = (muscle: string) =>
    (primary as string[]).includes(muscle)
      ? 'fill-muscle'
      : (secondary as string[]).includes(muscle)
        ? 'fill-muscle-support'
        : 'fill-figure'

  return (
    <>
      <div
        role="img"
        aria-label={`Otot utama: ${names(primary)}.${
          secondary.length ? ` Otot sokongan: ${names(secondary)}.` : ''
        }`}
        className="flex justify-evenly"
      >
        {VIEWS.map(({ side, label }) => {
          const { outline, body, other, muscles } = bodyMap[side]
          return (
            <figure key={side} className="w-32">
              <svg viewBox="0 0 228 427" className="w-full">
                <path d={outline} className="fill-figure-outline" />
                <path d={body} className="fill-bg" />
                <path d={other} className="fill-figure" />
                {Object.entries(muscles).map(([muscle, d]) => (
                  <path key={muscle} d={d} className={color(muscle)} />
                ))}
              </svg>
              <figcaption className="mt-2 text-center font-display text-base font-semibold text-muted uppercase">
                {label}
              </figcaption>
            </figure>
          )
        })}
      </div>
      {secondary.length > 0 && (
        <p className="mt-3 flex justify-center gap-5 text-xs text-muted" aria-hidden>
          <Key className="bg-muscle">Utama</Key>
          <Key className="bg-muscle-support">Sokongan</Key>
        </p>
      )}
    </>
  )
}

function Key({ className, children }: { className: string; children: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`size-2.5 rounded-full ${className}`} />
      {children}
    </span>
  )
}

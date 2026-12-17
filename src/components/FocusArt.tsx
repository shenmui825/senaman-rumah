import type { Focus } from '../data/catalog'

// Built-in placeholder artwork: one simple figure, cropped to and lit up at the focus area.
// A photo in public/img/focus/<id>.<ext> replaces it (see vite.config.ts).

const CROP: Record<Focus, string> = {
  arm: '20 22 120 70',
  shoulder: '20 8 120 70',
  back: '20 18 120 70',
  chest: '20 18 120 70',
  abs: '20 46 120 70',
  leg: '20 84 120 88',
}

export function FocusArt({ focus }: { focus: Focus }) {
  const photo = __FOCUS_IMAGES__[focus]
  if (photo)
    return (
      <img
        src={import.meta.env.BASE_URL + photo}
        alt=""
        className="size-full object-cover"
        loading="lazy"
      />
    )

  return <FocusFigure focus={[focus]} viewBox={CROP[focus]} fit="slice" />
}

type FigureProps = { focus: Focus[]; viewBox?: string; fit?: 'meet' | 'slice' }

/** The whole figure by default. */
export function FocusFigure({ focus, viewBox = '20 2 120 176', fit = 'meet' }: FigureProps) {
  const part = (id: Focus) => (focus.includes(id) ? 'fill-muscle' : 'fill-figure')

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio={`xMidYMid ${fit}`}
      className="size-full"
      aria-hidden
    >
      <circle cx="80" cy="18" r="9" className="fill-figure" />
      <rect x="75.5" y="26" width="9" height="9" rx="3" className="fill-figure" />
      {[1, -1].map((side) => (
        <g key={side} transform={side < 0 ? 'matrix(-1 0 0 1 160 0)' : undefined}>
          <circle cx="102" cy="42" r="7.5" className={part('shoulder')} />
          <rect x="98.5" y="50" width="9" height="24" rx="4.5" className={part('arm')} transform="rotate(-8 103 50)" />
          <rect x="103" y="75" width="7.5" height="25" rx="3.75" className={part('arm')} transform="rotate(-6 106 75)" />
          {focus.includes('back') ? (
            <>
              <path d="M81 33 L95 37 L81 50 Z" className="fill-muscle" />
              <path d="M81 53 L95 41 L94 60 L84 78 L81 78 Z" className="fill-muscle" />
              <rect x="81" y="80" width="11" height="9" rx="3" className="fill-figure" />
            </>
          ) : (
            <>
              <rect x="81" y="36" width="14" height="17" rx="5" className={part('chest')} />
              {[55, 64, 73].map((y) => (
                <rect key={y} x="81" y={y} width="7.5" height="8" rx="2.5" className={part('abs')} />
              ))}
              <rect x="89.5" y="55" width="4" height="25" rx="2" className={part('abs')} />
              <rect x="81" y="82" width="12" height="8" rx="3" className="fill-figure" />
            </>
          )}
          <rect x="81.5" y="92" width="13" height="38" rx="6" className={part('leg')} />
          <rect x="83" y="132" width="10" height="36" rx="5" className={part('leg')} />
        </g>
      ))}
    </svg>
  )
}

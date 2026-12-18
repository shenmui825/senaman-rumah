import { Check } from 'lucide-react'
import { FOCUS, type Focus } from '../data/catalog'
import { FocusArt } from './FocusArt'

type Props = { focus: Focus; selected: boolean; onToggle: () => void }

export function FocusCard({ focus, selected, onToggle }: Props) {
  const { label, hint } = FOCUS[focus]
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={`cursor-pointer rounded-card bg-card p-3 text-left ring-inset transition-[box-shadow,scale] active:scale-[0.98] ${
        selected ? 'ring-2 ring-accent' : 'ring-1 ring-line'
      }`}
    >
      <span className="relative block aspect-[7/4] overflow-hidden rounded-control border border-line bg-radial from-accent-soft to-bg">
        <FocusArt focus={focus} />
        {selected && (
          <span className="absolute top-1.5 right-1.5 flex size-[18px] items-center justify-center rounded-full bg-accent text-accent-ink">
            <Check size={12} strokeWidth={3} aria-hidden />
          </span>
        )}
      </span>
      <span className="mt-2.5 block font-display text-xl leading-none font-semibold uppercase">
        {label}
      </span>
      <span className="mt-1.5 flex h-4 items-center text-xs text-muted">
        {selected ? (
          <span className="flex items-center gap-1 rounded bg-accent-soft px-1.5 py-0.5 text-accent">
            <Check size={10} strokeWidth={3} aria-hidden />
            Dipilih
          </span>
        ) : (
          hint
        )}
      </span>
    </button>
  )
}

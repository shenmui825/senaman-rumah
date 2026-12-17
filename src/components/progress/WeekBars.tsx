import { useScrub } from '../../hooks/useScrub'
import { DAY_NAMES } from '../../lib/dates'
import type { Week } from '../../lib/stats'

type Props = {
  week: Week
  selected: number
  onSelect: (day: number) => void
  label: string
  unit: string
  /** Draws a target line, and keeps it in range. */
  goal?: number
  todayClass?: string
}

export function WeekBars(props: Props) {
  const { week, selected, onSelect, label, unit, goal, todayClass = 'bg-accent' } = props
  const { values, today } = week
  const max = Math.max(...values, goal ? goal * 1.15 : 0, 1)
  const scrub = useScrub({
    count: today + 1,
    index: selected,
    onChange: onSelect,
    locate: (f) => Math.floor(f * 7),
    label,
    valueText: `${DAY_NAMES[selected]}: ${Math.round(values[selected])} ${unit}`,
  })

  return (
    <div {...scrub} className="w-[176px] shrink-0 cursor-pointer rounded select-none">
      <div className="relative flex h-16">
        {values.map((value, day) => (
          <div key={day} className="flex flex-1 justify-center">
            <div className="relative w-3 overflow-hidden rounded-[4px] bg-track">
              <div
                className={`absolute inset-x-0 bottom-0 rounded-[4px] transition-[height] ${
                  day === today ? todayClass : 'bg-accent'
                } ${day === selected ? '' : 'opacity-60'}`}
                style={{ height: `${(value / max) * 100}%`, minHeight: value > 0 ? 4 : 0 }}
              />
            </div>
          </div>
        ))}
        {goal && (
          <div
            className="absolute inset-x-0 border-t border-dashed border-ink/50"
            style={{ bottom: `${(goal / max) * 100}%` }}
          />
        )}
      </div>
      <div className="mt-1.5 flex text-[11px]" aria-hidden>
        {DAY_NAMES.map((name, day) => (
          <span
            key={name}
            className={`flex-1 text-center ${
              day === selected ? 'font-semibold text-ink' : 'text-muted'
            }`}
          >
            {name[0]}
          </span>
        ))}
      </div>
    </div>
  )
}

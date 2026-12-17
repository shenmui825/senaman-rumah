import { Minus, Plus } from 'lucide-react'
import { Button } from '../Button'

type Props = {
  label: string
  unit: string
  /** Kept as text so it can be empty or half typed. */
  value: string
  onChange: (value: string) => void
  step: number
  min: number
  max: number
  decimals?: number
}

/** Reads "71,5" as well as "71.5"; NaN if it is not a number. */
export const parseNumber = (text: string) =>
  text.trim() ? Number(text.trim().replace(',', '.')) : NaN

export function NumberField({
  label,
  unit,
  value,
  onChange,
  step,
  min,
  max,
  decimals = 0,
}: Props) {
  const nudge = (by: number) => {
    const next = Math.min(max, Math.max(min, (parseNumber(value) || min) + by))
    onChange(next.toFixed(decimals))
  }
  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" aria-label={`Kurangkan ${label}`} onClick={() => nudge(-step)}>
        <Minus size={18} aria-hidden />
      </Button>
      <label className="flex min-w-0 flex-1 items-baseline justify-center gap-2 rounded-control border border-line bg-bg px-3 py-2 focus-within:border-accent">
        <span className="sr-only">{label}</span>
        <input
          inputMode={decimals ? 'decimal' : 'numeric'}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={(e) => e.target.select()}
          className="w-24 bg-transparent text-right font-display text-4xl leading-tight font-bold tabular-nums outline-none"
        />
        <span className="text-muted">{unit}</span>
      </label>
      <Button variant="outline" aria-label={`Tambah ${label}`} onClick={() => nudge(step)}>
        <Plus size={18} aria-hidden />
      </Button>
    </div>
  )
}

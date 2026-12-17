import { useState } from 'react'
import { useScrub } from '../../hooks/useScrub'
import { addDays, daysBetween, shortDate } from '../../lib/dates'
import { smoothPath, WEIGHT_DAYS } from '../../lib/stats'
import type { WeightEntry } from '../../store/weight'

const GRID = [0, 1 / 3, 2 / 3, 1]

/** A range in whole kilos that divides by 3, so small wobbles do not look like cliffs. */
function scale(weights: number[]) {
  const [min, max] = [Math.min(...weights), Math.max(...weights)]
  let low = Math.floor(min - 0.3)
  let high = Math.ceil(max + 0.3)
  while ((high - low) % 3) {
    if (high - max <= min - low) high++
    else low--
  }
  return { low, high }
}

/** Expects at least one point, all within 30 days of `start`. */
export function WeightChart({ points, start }: { points: WeightEntry[]; start: string }) {
  const [chosen, setChosen] = useState<string>()
  const found = points.findIndex((p) => p.date === chosen)
  const index = found < 0 ? points.length - 1 : found
  const { low, high } = scale(points.map((p) => p.kg))

  // In percent of the plot, which the SVG stretches to fit.
  const placed = points.map((p) => ({
    ...p,
    x: (daysBetween(start, p.date) / (WEIGHT_DAYS - 1)) * 100,
    y: ((high - p.kg) / (high - low)) * 100,
  }))
  const current = placed[index]
  const line = smoothPath(placed)
  // The label goes on the side the line bends away from, if it fits there.
  const beside = placed[index - 1] ?? placed[index + 1] ?? current
  const tipBelow = current.y < 32 || (current.y < 68 && beside.y < current.y)

  const scrub = useScrub({
    count: points.length,
    index,
    onChange: (i) => setChosen(points[i].date),
    locate: (f) => {
      const distance = (i: number) => Math.abs(placed[i].x - f * 100)
      return placed.reduce((best, _, i) => (distance(i) < distance(best) ? i : best), 0)
    },
    label: 'Carta berat badan 30 hari',
    valueText: `${shortDate(current.date)}: ${current.kg.toFixed(1)} kg`,
  })

  return (
    <div className="flex gap-2">
      <div className="min-w-0 flex-1">
        <div {...scrub} className="relative h-32 cursor-pointer rounded select-none">
          {GRID.map((f) => (
            <div
              key={f}
              className="absolute inset-x-0 border-t border-line"
              style={{ top: `${f * 100}%` }}
            />
          ))}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
            aria-hidden
          >
            <defs>
              <linearGradient id="weight-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0.4" />
                <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {placed.length > 1 && (
              <>
                <path
                  d={`${line}L${placed.at(-1)!.x},100L${placed[0].x},100Z`}
                  fill="url(#weight-fill)"
                />
                <path
                  d={line}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </>
            )}
          </svg>
          <span
            className="absolute size-3 -translate-1/2 rounded-full bg-accent ring-2 ring-card"
            style={{ left: `${current.x}%`, top: `${current.y}%` }}
          />
          {/* Slides along with the point, and stays inside the plot at both ends. */}
          <span
            className="absolute rounded-lg border border-accent bg-card px-2 py-1 text-xs whitespace-nowrap text-muted"
            style={{
              left: `${current.x}%`,
              top: `calc(${current.y}% ${tipBelow ? '+ 12px' : '- 12px'})`,
              translate: `-${current.x}% ${tipBelow ? '0' : '-100%'}`,
            }}
          >
            {shortDate(current.date)} •{' '}
            <span className="font-medium text-ink">{current.kg.toFixed(1)} kg</span>
          </span>
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-muted" aria-hidden>
          {[0, 14, WEIGHT_DAYS - 1].map((day) => (
            <span key={day}>{shortDate(addDays(start, day))}</span>
          ))}
        </div>
      </div>
      <div className="relative h-32 w-5 text-[11px] text-muted" aria-hidden>
        {GRID.map((f) => (
          <span
            key={f}
            className="absolute right-0 -translate-y-1/2"
            style={{ top: `${f * 100}%` }}
          >
            {Math.round(high - f * (high - low))}
          </span>
        ))}
      </div>
    </div>
  )
}

import type { Workout } from '../store/history'
import type { WeightEntry } from '../store/weight'
import { addDays, dayKey, weekday } from './dates'

export type Metric = 'kcal' | 'minutes'
export type Week = {
  /** Sunday to Saturday; days still to come are 0. */
  values: number[]
  /** Index of today, and so of the last day that counts. */
  today: number
  average: number
  /** Against the same days last week, as a fraction; null if there was nothing then. */
  change: number | null
}

const amount = (w: Workout, metric: Metric) => (metric === 'kcal' ? w.kcal : w.seconds / 60)
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

export function weekStats(workouts: Workout[], metric: Metric, todayKey = dayKey()): Week {
  const perDay = new Map<string, number>()
  for (const w of workouts) {
    const key = dayKey(new Date(w.date))
    perDay.set(key, (perDay.get(key) ?? 0) + amount(w, metric))
  }
  const today = weekday(todayKey)
  const days = (start: string, count: number) =>
    Array.from({ length: count }, (_, i) => perDay.get(addDays(start, i)) ?? 0)

  const sunday = addDays(todayKey, -today)
  const values = days(sunday, 7)
  const total = sum(values.slice(0, today + 1))
  const before = sum(days(addDays(sunday, -7), today + 1))
  return {
    values,
    today,
    average: total / (today + 1),
    change: before > 0 ? (total - before) / before : null,
  }
}

export const WEIGHT_DAYS = 30

export function weightTrend(entries: WeightEntry[], todayKey = dayKey()) {
  const start = addDays(todayKey, 1 - WEIGHT_DAYS)
  const points = entries.filter((e) => e.date >= start && e.date <= todayKey)
  const latest = entries.at(-1)
  // Measured from the weight going into the period, if there is one.
  const base = entries.findLast((e) => e.date < start) ?? points[0]
  const change = points.length && latest && base !== latest ? latest.kg - base.kg : null
  return { start, points, latest, change }
}

/** A smooth line through the points that never overshoots them (monotone cubic). */
export function smoothPath(points: { x: number; y: number }[]) {
  if (!points.length) return ''
  const n = points.length
  const slopes = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x))
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0] ?? 0
    if (i === n - 1) return slopes[n - 2]
    const [a, b] = [slopes[i - 1], slopes[i]]
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  })
  let d = `M${points[0].x},${points[0].y}`
  for (let i = 1; i < n; i++) {
    const [p, q] = [points[i - 1], points[i]]
    const h = (q.x - p.x) / 3
    d += `C${p.x + h},${p.y + tangents[i - 1] * h} ${q.x - h},${q.y - tangents[i] * h} ${q.x},${q.y}`
  }
  return d
}

import { FOCUS, knownFocus, FOCUS_IDS, type Equipment, type Focus } from '../data/catalog'
import { buildSession, type Level, type SessionSpec } from './session'

export const PLAN_DAYS = 30
const CYCLE = 4 // three training days, then a rest day

export type PlanConfig = { level: Level; equipment: Equipment; focus: Focus[] }
export type PlanDay = { day: number; rest: true } | { day: number; rest: false; focus: Focus[] }

export const isRestDay = (day: number) => day % CYCLE === 0

/**
 * Two areas per training day. In every block of three, two days are led by a chosen area
 * and one by the rest, so all areas rotate but the chosen ones come up more often.
 */
export function generatePlan(chosen: Focus[]): PlanDay[] {
  const others = FOCUS_IDS.filter((f) => !chosen.includes(f))
  const count = Object.fromEntries(FOCUS_IDS.map((f) => [f, 0])) as Record<Focus, number>
  const weight = (f: Focus) => (chosen.includes(f) ? 2 : 1)
  let yesterday: Focus[] = []

  // The least-trained area for its weight, avoiding yesterday's if there is a choice.
  const pick = (pool: Focus[], taken: Focus[]) => {
    const free = pool.filter((f) => !taken.includes(f))
    const rested = free.filter((f) => !yesterday.includes(f))
    return (rested.length ? rested : free).reduce<Focus | undefined>(
      (best, f) =>
        best === undefined || count[f] / weight(f) < count[best] / weight(best) ? f : best,
      undefined,
    )
  }

  return Array.from({ length: PLAN_DAYS }, (_, i): PlanDay => {
    const day = i + 1
    if (isRestDay(day)) {
      yesterday = []
      return { day, rest: true }
    }
    // Which areas may fill each slot. With many chosen areas the others need fewer slots,
    // otherwise they would come up more often than the chosen ones.
    const othersDay = day % CYCLE === 3 && others.length > 1
    const [firstPool, secondPool] = othersDay
      ? [others, chosen.length >= 4 ? chosen : others]
      : [chosen.length ? chosen : FOCUS_IDS, others.length > 1 && chosen.length >= 3 ? chosen : FOCUS_IDS]
    const first = pick(firstPool, [])!
    const second = pick(secondPool, [first])!
    const focus = FOCUS_IDS.filter((f) => f === first || f === second)
    for (const f of focus) count[f]++
    yesterday = focus
    return { day, rest: false, focus }
  })
}

/** Sessions grow by one set every ten days. */
export function planSession({ level, equipment }: PlanConfig, day: number, focus: Focus[]) {
  const spec: SessionSpec = {
    equipment,
    focus,
    level,
    extra: Math.floor((day - 1) / 10),
    seed: day,
  }
  return buildSession(spec)
}

export const focusLabel = (focus: Focus[]) => {
  const labels = knownFocus(focus).map((f) => FOCUS[f].label)
  return labels.length > 2 ? labels.join(', ') : labels.join(' & ')
}

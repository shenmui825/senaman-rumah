import { describe, expect, it } from 'vitest'
import { FOCUS_IDS, type Equipment, type Focus } from '../data/catalog'
import { generatePlan, planSession, PLAN_DAYS } from './plan'
import { estimateSession, formatAmount, getExercise, LEVELS } from './session'

const selections: Focus[][] = Array.from({ length: 63 }, (_, i) =>
  FOCUS_IDS.filter((_, bit) => ((i + 1) >> bit) & 1),
)
const training = (focus: Focus[]) => generatePlan(focus).flatMap((d) => (d.rest ? [] : [d]))

describe('generatePlan', () => {
  it.each(selections.map((s) => [s.join('+'), s] as const))('%s', (_, chosen) => {
    const plan = generatePlan(chosen)
    expect(plan).toHaveLength(PLAN_DAYS)
    expect(plan.filter((d) => d.rest).map((d) => d.day)).toEqual([4, 8, 12, 16, 20, 24, 28])

    const days = training(chosen)
    const count = (f: Focus) => days.filter((d) => d.focus.includes(f)).length
    for (const d of days) expect(new Set(d.focus).size).toBe(2)
    for (const f of FOCUS_IDS) expect(count(f), `${f} never trained`).toBeGreaterThan(0)

    const others = FOCUS_IDS.filter((f) => !chosen.includes(f))
    const withChosen = days.filter((d) => d.focus.some((f) => chosen.includes(f))).length
    expect(withChosen / days.length).toBeGreaterThanOrEqual(2 / 3)
    if (others.length)
      expect(Math.min(...chosen.map(count))).toBeGreaterThanOrEqual(Math.max(...others.map(count)))
  })
})

describe('planSession', () => {
  it('gives sensible sessions for every level, equipment and day', () => {
    for (const equipment of ['dumbbell', 'none'] as Equipment[])
      for (const level of LEVELS)
        for (const chosen of selections)
          for (const d of training(chosen)) {
            const items = planSession({ level, equipment, focus: chosen }, d.day, d.focus)
            const { minutes, kcal } = estimateSession(items, level)
            expect(minutes).toBeGreaterThanOrEqual(10)
            expect(minutes).toBeLessThanOrEqual(35)
            expect(kcal).toBeGreaterThan(0)
            for (const item of items) {
              const exercise = getExercise(item.exerciseId)!
              expect(exercise.equipment).toBe(equipment)
              expect(exercise.focus.some((f) => d.focus.includes(f))).toBe(true)
              if (item.perSide) expect((item.reps ?? item.seconds)! % 2).toBe(0)
            }
          }
  })
})

describe('formatAmount', () => {
  it('describes reps and holds in Malay', () => {
    expect(formatAmount({ reps: 14, perSide: true })).toBe('Setiap sisi x 7')
    expect(formatAmount({ reps: 12 })).toBe('12 ulangan')
    expect(formatAmount({ seconds: 40, perSide: true })).toBe('Setiap sisi 20 saat')
  })
})

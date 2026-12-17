import { describe, expect, it } from 'vitest'
import type { Workout } from '../store/history'
import { addDays, daysBetween, shortDate } from './dates'
import { smoothPath, weekStats, weightTrend } from './stats'

// 2026-12-17 is a Thursday.
const TODAY = '2026-12-17'
const at = (day: string, kcal: number, minutes: number): Workout => ({
  date: new Date(`${day}T21:30:00`).toISOString(), // local time, on purpose
  kcal,
  seconds: minutes * 60,
  focus: ['arm'],
  level: 1,
})

describe('weekStats', () => {
  it('adds up each local day, Sunday first', () => {
    const week = weekStats(
      [at('2026-12-13', 50, 10), at(TODAY, 60, 12), at(TODAY, 20, 3), at('2026-12-12', 999, 99)],
      'kcal',
      TODAY,
    )
    expect(week.values).toEqual([50, 0, 0, 0, 80, 0, 0])
    expect(week.today).toBe(4)
    expect(week.average).toBe(130 / 5)
  })

  it('compares with the same days last week only', () => {
    const last = [at('2026-12-07', 100, 20), at('2026-12-12', 500, 60)] // Monday, Saturday
    expect(weekStats([...last, at(TODAY, 112, 20)], 'kcal', TODAY).change).toBeCloseTo(0.12)
    expect(weekStats([...last, at(TODAY, 112, 20)], 'minutes', TODAY).change).toBe(0)
    expect(weekStats([at(TODAY, 1, 1)], 'kcal', TODAY).change).toBeNull()
  })
})

describe('weightTrend', () => {
  it('covers 30 days and measures from the weight before them', () => {
    const trend = weightTrend(
      [
        { date: '2026-11-01', kg: 73 },
        { date: '2026-11-18', kg: 72.6 },
        { date: TODAY, kg: 71.2 },
      ],
      TODAY,
    )
    expect(trend.start).toBe('2026-11-18')
    expect(trend.points).toHaveLength(2)
    expect(trend.change).toBeCloseTo(-1.8)
  })

  it('has no change from a single entry, or none', () => {
    expect(weightTrend([{ date: TODAY, kg: 70 }], TODAY).change).toBeNull()
    expect(weightTrend([], TODAY)).toMatchObject({ points: [], latest: undefined, change: null })
  })
})

describe('helpers', () => {
  it('handles month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(daysBetween('2026-11-18', TODAY)).toBe(29)
    expect(shortDate('2026-08-03')).toBe('3 Ogo')
  })

  it('draws a path for any number of points', () => {
    expect(smoothPath([])).toBe('')
    expect(smoothPath([{ x: 1, y: 2 }])).toBe('M1,2')
    const path = smoothPath([
      { x: 0, y: 0 },
      { x: 3, y: 3 },
      { x: 6, y: 0 },
    ])
    expect(path).not.toContain('NaN')
  })
})

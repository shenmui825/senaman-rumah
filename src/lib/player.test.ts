import { describe, expect, it } from 'vitest'
import { addRest, advance, cueBetween, currentCount, onSecondSide, previous, skip, type PlayerState } from './player'
import { estimateSession, type SessionItem } from './session'

const items: SessionItem[] = [
  { exerciseId: 'bicep-curl', reps: 12, set: 1, sets: 1 }, // 42 s
  { exerciseId: 'side-plank', seconds: 40, perSide: true, set: 1, sets: 1 },
]
const ctx = { items, level: 1 as const } // 35 s rest
const start: PlayerState = {
  position: 0, phase: 'ready', t: 0, extraRest: 0, seconds: 0, kcal: 0, finished: 0,
}

describe('player', () => {
  it('runs ready, work, rest, work, done', () => {
    let s = advance(start, 4.9, ctx)
    expect(s.phase).toBe('ready')
    s = advance(s, 0.2, ctx)
    expect(s).toMatchObject({ phase: 'work', position: 0 })
    expect(currentCount(s, items[0])).toBe(1)
    s = advance(s, 41.8, ctx)
    expect(currentCount(s, items[0])).toBe(12)
    s = advance(s, 0.2, ctx)
    expect(s).toMatchObject({ phase: 'rest', position: 1, finished: 1 })
    s = advance(s, 35, ctx)
    expect(s).toMatchObject({ phase: 'work', position: 1 })
    expect(onSecondSide(s, items[1])).toBe(false)
    s = advance(s, 20, ctx)
    expect(onSecondSide(s, items[1])).toBe(true)
    s = advance(s, 20, ctx)
    expect(s).toMatchObject({ phase: 'done', position: 2, finished: 2 })
  })

  it('gives the same totals in small ticks, in one jump, and in the estimate', () => {
    let ticks = start
    for (let i = 0; i < 2000; i++) ticks = advance(ticks, 0.1, ctx)
    const jump = advance(start, 1000, ctx)
    expect(jump.seconds).toBeCloseTo(42 + 35 + 40)
    expect(ticks.seconds).toBeCloseTo(jump.seconds)
    expect(ticks.kcal).toBeCloseTo(jump.kcal)
    expect(Math.round(jump.kcal)).toBe(estimateSession(items, 1).kcal)
  })

  it('does not count skipped sets, and stops after the last', () => {
    let s = skip(start, ctx)
    expect(s.phase).toBe('work')
    s = skip(s, ctx)
    expect(s).toMatchObject({ phase: 'ready', position: 1, finished: 0 })
    s = skip(skip(s, ctx), ctx)
    expect(s).toMatchObject({ phase: 'done', finished: 0, seconds: 0 })
    expect(skip(s, ctx)).toBe(s)
  })

  it('goes back one set, and extends rest', () => {
    const rest = advance(start, 5 + 42 + 1, ctx)
    expect(previous(rest)).toMatchObject({ phase: 'ready', position: 0, t: 0 })
    expect(previous(start).position).toBe(0)
    expect(advance(addRest(rest), 35, ctx).phase).toBe('rest')
    expect(advance(addRest(rest), 49.5, ctx)).toMatchObject({ phase: 'work', extraRest: 0 })
  })
})

describe('sounds', () => {
  it('come at the right moments through a whole session', () => {
    const heard: string[] = []
    let s = start
    for (let i = 1; i < 2000 && s.phase !== 'done'; i++) {
      const next = advance(s, 0.1, ctx)
      const cue = cueBetween(s, next, ctx)
      if (cue) heard.push(cue)
      s = next
    }
    const countdown = ['count', 'count', 'count']
    expect(heard).toEqual([
      ...countdown, 'go', ...Array(11).fill('rep'), 'set',
      ...countdown, 'go', 'switch', ...countdown, 'finish',
    ])
  })

  it('stay quiet when a set is skipped', () => {
    const working = advance(start, 6, ctx)
    expect(cueBetween(working, skip(working, ctx), ctx)).toBeUndefined()
  })
})

it('uses the rest and lead-in chosen by the user', () => {
  const own = { ...ctx, rest: 60, ready: 10 }
  let s = advance(start, 9.9, own)
  expect(s.phase).toBe('ready')
  s = advance(s, 0.2 + 42 + 59, own)
  expect(s).toMatchObject({ phase: 'rest', position: 1 })
  expect(advance(s, 1, own).phase).toBe('work')
  expect(estimateSession(items, 1, 70, 95).minutes - estimateSession(items, 1).minutes).toBe(1)
})

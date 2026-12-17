import {
  calories,
  DEFAULT_WEIGHT_KG,
  getExercise,
  restSeconds,
  SECONDS_PER_REP,
  workSeconds,
  type Level,
  type SessionItem,
} from './session'

// The player as plain state and pure functions; usePlayer drives it with a clock.

export const READY_SECONDS = 5
export const EXTRA_REST_SECONDS = 15

/** `ready` is a short lead-in; `rest` comes before items[position], after finishing a set. */
export type Phase = 'ready' | 'work' | 'rest' | 'done'

export type PlayerState = {
  position: number
  phase: Phase
  /** Seconds into the phase. */
  t: number
  /** Added to the current rest by the user. */
  extraRest: number
  /** Totals for the session: exercise and rest time, calories, sets completed. */
  seconds: number
  kcal: number
  finished: number
}

export type PlayerContext = {
  items: SessionItem[]
  level: Level
  kg?: number
  /** Seconds chosen by the user, instead of the level's rest and the usual lead-in. */
  rest?: number
  ready?: number
}

export function phaseLength(state: PlayerState, { items, level, rest, ready }: PlayerContext) {
  if (state.phase === 'ready') return ready || READY_SECONDS
  if (state.phase === 'rest') return (rest || restSeconds(level)) + state.extraRest
  if (state.phase === 'work') return workSeconds(items[state.position])
  return Infinity
}

const enter = (state: PlayerState, position: number, phase: Phase): PlayerState => ({
  ...state,
  position,
  phase,
  t: 0,
  extraRest: 0,
})

/** Moves the clock on by `dt` seconds, through as many phases as that covers. */
export function advance(state: PlayerState, dt: number, ctx: PlayerContext): PlayerState {
  let s = state
  let left = dt
  while (left > 0 && s.phase !== 'done') {
    const step = Math.min(left, phaseLength(s, ctx) - s.t)
    left -= step
    s = { ...s, t: s.t + step }
    if (s.phase !== 'ready') {
      const item = ctx.items[s.phase === 'rest' ? s.position - 1 : s.position]
      const met = getExercise(item.exerciseId)?.met ?? 0
      s.seconds += step
      s.kcal += calories(met, ctx.kg ?? DEFAULT_WEIGHT_KG, step)
    }
    if (s.t < phaseLength(s, ctx)) break
    if (s.phase !== 'work') s = enter(s, s.position, 'work')
    else {
      const next = s.position + 1
      s = enter(s, next, next < ctx.items.length ? 'rest' : 'done')
      s.finished += 1
    }
  }
  return s
}

/** Skips the lead-in or rest, or moves to the next set without counting this one. */
export function skip(state: PlayerState, { items }: PlayerContext): PlayerState {
  if (state.phase === 'done') return state
  if (state.phase !== 'work') return enter(state, state.position, 'work')
  const next = state.position + 1
  return enter(state, next, next < items.length ? 'ready' : 'done')
}

export const previous = (state: PlayerState) =>
  enter(state, Math.max(0, state.position - 1), 'ready')

export const addRest = (state: PlayerState): PlayerState => ({
  ...state,
  extraRest: state.extraRest + EXTRA_REST_SECONDS,
})

/** The rep being done now (from 1), or whole seconds held so far. */
export function currentCount(state: PlayerState, item: SessionItem) {
  if (item.seconds !== undefined) return Math.min(item.seconds, Math.floor(state.t))
  return Math.min(item.reps!, Math.floor(state.t / SECONDS_PER_REP) + 1)
}

/** For exercises that do one whole side first: true once it is time for the other. */
export const onSecondSide = (state: PlayerState, item: SessionItem) =>
  state.phase === 'work' &&
  !!getExercise(item.exerciseId)?.switchSides &&
  state.t >= workSeconds(item) / 2

export type Cue = 'count' | 'go' | 'rep' | 'switch' | 'set' | 'finish'

/** The sound to make, if any, on going from one state to the next. */
export function cueBetween(
  before: PlayerState,
  after: PlayerState,
  context: PlayerContext,
): Cue | undefined {
  if (after.phase !== before.phase || after.position !== before.position) {
    if (after.finished > before.finished) return after.phase === 'done' ? 'finish' : 'set'
    return after.phase === 'work' ? 'go' : undefined
  }
  if (after.phase === 'done' || after.t <= before.t) return undefined

  const item = context.items[after.position]
  if (onSecondSide(after, item) && !onSecondSide(before, item)) return 'switch'
  if (after.phase === 'work' && item.seconds === undefined)
    return currentCount(after, item) > currentCount(before, item) ? 'rep' : undefined

  // Counts down the last three seconds.
  const left = (state: PlayerState) => Math.ceil(phaseLength(state, context) - state.t)
  return left(after) < left(before) && left(after) <= 3 && left(after) >= 1 ? 'count' : undefined
}

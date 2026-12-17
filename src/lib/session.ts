import type { Equipment, Focus } from '../data/catalog'
import { EXERCISES, type Exercise } from '../data/exercises'

export type Level = 1 | 2 | 3
export const LEVELS: Level[] = [1, 2, 3]

/** `size` is the target number of sets in a session; `scale` multiplies reps and holds. */
export const LEVEL_SETTINGS: Record<Level, { size: number; restSeconds: number; scale: number }> = {
  1: { size: 12, restSeconds: 35, scale: 1 },
  2: { size: 14, restSeconds: 30, scale: 1.2 },
  3: { size: 16, restSeconds: 25, scale: 1.4 },
}
const MAX_ROUNDS = 4
export const SECONDS_PER_REP = 3.5

/** Used for calorie estimates until the user logs a weight. */
export const DEFAULT_WEIGHT_KG = 70

type Amount = Pick<Exercise, 'reps' | 'seconds' | 'perSide'>

/** One set of one exercise. Plain data, so a session in progress can be stored. */
export type SessionItem = Amount & { exerciseId: string; set: number; sets: number }

export type SessionSpec = {
  equipment: Equipment
  focus: Focus[]
  level: Level
  /** Sets on top of the level's usual size. */
  extra?: number
  /** Varies which exercises come first, so days with the same focus differ. */
  seed?: number
}

const byId = new Map(EXERCISES.map((e) => [e.id, e]))
export const getExercise = (id: string) => byId.get(id)

export const restSeconds = (level: Level) => LEVEL_SETTINGS[level].restSeconds

/** Takes one exercise per focus area in turn, so every area gets a fair share. */
function pickExercises({ equipment, focus, seed = 0 }: SessionSpec, count: number) {
  const queues = focus.map((f) => {
    const matches = EXERCISES.filter((e) => e.equipment === equipment && e.focus.includes(f))
    const start = matches.length ? seed % matches.length : 0
    return [...matches.slice(start), ...matches.slice(0, start)]
  })
  const picked = new Set<Exercise>()
  while (picked.size < count && queues.some((q) => q.length)) {
    for (const queue of queues) {
      let next = queue.shift()
      while (next && picked.has(next)) next = queue.shift()
      if (next && picked.size < count) picked.add(next)
    }
  }
  return [...picked]
}

export function scaleAmount({ reps, seconds, perSide }: Exercise, scale: number): Amount {
  // Keep halves whole for per-side work, and holds in 5-second steps on each side.
  const round = (value: number, step: number) => {
    const s = perSide ? step * 2 : step
    return Math.round((value * scale) / s) * s
  }
  return seconds !== undefined
    ? { seconds: round(seconds, 5), perSide }
    : { reps: round(reps!, 1), perSide }
}

/** A circuit: a list of exercises repeated in rounds until it is about the level's size. */
export function buildSession(spec: SessionSpec): SessionItem[] {
  const { size: base, scale } = LEVEL_SETTINGS[spec.level]
  const size = base + (spec.extra ?? 0)
  const exercises = pickExercises(spec, Math.max(Math.ceil(size / 2), spec.focus.length))
  if (!exercises.length) return []

  const sets = Math.min(MAX_ROUNDS, Math.max(1, Math.round(size / exercises.length)))
  return Array.from({ length: sets }, (_, round) =>
    exercises.map((e) => ({
      exerciseId: e.id,
      ...scaleAmount(e, scale),
      set: round + 1,
      sets,
    })),
  ).flat()
}

export const workSeconds = ({ reps, seconds }: Amount) => seconds ?? reps! * SECONDS_PER_REP

/** MET x kg x hours. Rest between sets counts, as MET values for circuits include it. */
export const calories = (met: number, kg: number, seconds: number) => (met * kg * seconds) / 3600

/** `rest` is the user's own choice of seconds, if any. */
export function estimateSession(
  items: SessionItem[],
  level: Level,
  kg = DEFAULT_WEIGHT_KG,
  rest = 0,
) {
  let seconds = 0
  let kcal = 0
  items.forEach((item, i) => {
    const t = workSeconds(item) + (i < items.length - 1 ? rest || restSeconds(level) : 0)
    seconds += t
    kcal += calories(getExercise(item.exerciseId)?.met ?? 0, kg, t)
  })
  return { minutes: Math.round(seconds / 60), kcal: Math.round(kcal) }
}

/** "12 ulangan", "Setiap sisi x 7", "30 saat", "Setiap sisi 20 saat" */
export function formatAmount({ reps, seconds, perSide }: Amount) {
  if (seconds !== undefined) return perSide ? `Setiap sisi ${seconds / 2} saat` : `${seconds} saat`
  return perSide ? `Setiap sisi x ${reps! / 2}` : `${reps} ulangan`
}

/** The same, worded to be read aloud. */
export function speakAmount({ reps, seconds, perSide }: Amount) {
  const total = seconds ?? reps!
  const unit = seconds !== undefined ? 'saat' : 'ulangan'
  return perSide ? `${total / 2} ${unit} setiap sisi` : `${total} ${unit}`
}

import type { Equipment, Focus } from '../data/catalog'
import { EXERCISES, type Exercise } from '../data/exercises'

export const SESSION_SIZE = 8

/** Takes one exercise per focus area in turn, so every chosen area gets a fair share. */
export function buildSession(equipment: Equipment, focus: Focus[], size = SESSION_SIZE) {
  const available = EXERCISES.filter((e) => e.equipment === equipment)
  const queues = focus.map((f) => available.filter((e) => e.focus.includes(f)))
  const picked = new Set<Exercise>()

  while (picked.size < size && queues.some((q) => q.length)) {
    for (const queue of queues) {
      let next = queue.shift()
      while (next && picked.has(next)) next = queue.shift()
      if (next && picked.size < size) picked.add(next)
    }
  }
  return [...picked]
}

/** "12 ulangan", "Setiap sisi x 7", "30 saat", "Setiap sisi 20 saat" */
export function formatAmount({ reps, seconds, perSide }: Exercise) {
  if (seconds !== undefined) return perSide ? `Setiap sisi ${seconds / 2} saat` : `${seconds} saat`
  return perSide ? `Setiap sisi x ${reps! / 2}` : `${reps} ulangan`
}

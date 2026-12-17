import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Equipment, Focus } from '../data/catalog'
import type { Level, SessionItem } from '../lib/session'

/** One unfinished session per slot: the quick one from Pilih Fokus, and one per plan level. */
export type SessionKey = 'quick' | `plan-${Level}`

type Progress = {
  /** Number of items finished or skipped; also the index of the current one. */
  position: number
  /** Totals so far, so a resumed session keeps them. */
  seconds: number
  kcal: number
  finished: number
}

const NO_PROGRESS: Progress = { position: 0, seconds: 0, kcal: 0, finished: 0 }

export type ActiveSession = {
  level: Level
  /** Plan day, when the session belongs to a plan. */
  day?: number
  equipment: Equipment
  focus: Focus[]
  items: SessionItem[]
} & Progress

type Store = {
  active: Partial<Record<SessionKey, ActiveSession>>
  start: (key: SessionKey, session: Omit<ActiveSession, keyof Progress>) => void
  saveProgress: (key: SessionKey, progress: Progress) => void
  clear: (key: SessionKey) => void
}

export const useSessions = create<Store>()(
  persist(
    (set) => ({
      active: {},
      start: (key, session) =>
        set(({ active }) => ({ active: { ...active, [key]: { ...session, ...NO_PROGRESS } } })),
      saveProgress: (key, { position, seconds, kcal, finished }) =>
        set(({ active }) => {
          const session = active[key]
          if (!session) return {}
          const progress = { position, seconds, kcal, finished }
          return { active: { ...active, [key]: { ...session, ...progress } } }
        }),
      clear: (key) => set(({ active }) => ({ active: { ...active, [key]: undefined } })),
    }),
    {
      name: 'senaman-rumah:sessions',
      version: 2,
      // v1 had no totals; unfinished sessions from then simply start again.
      migrate: () => ({ active: {} }),
    },
  ),
)

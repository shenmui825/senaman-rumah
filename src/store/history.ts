import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Focus } from '../data/catalog'
import type { Level } from '../lib/session'

/** A finished workout. Progress is worked out from these. */
export type Workout = {
  date: string
  seconds: number
  kcal: number
  focus: Focus[]
  level: Level
  day?: number
}

type Store = { workouts: Workout[]; add: (workout: Omit<Workout, 'date'>) => void }

export const useHistory = create<Store>()(
  persist(
    (set) => ({
      workouts: [],
      add: (workout) =>
        set(({ workouts }) => ({
          workouts: [...workouts, { ...workout, date: new Date().toISOString() }],
        })),
    }),
    { name: 'senaman-rumah:history', version: 1 },
  ),
)

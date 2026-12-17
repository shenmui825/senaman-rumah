import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_WEIGHT_KG } from '../lib/session'

export type WeightEntry = { date: string; kg: number }

type Store = {
  /** At most one per day, oldest first. */
  entries: WeightEntry[]
  log: (date: string, kg: number) => void
  remove: (date: string) => void
}

export const useWeight = create<Store>()(
  persist(
    (set) => ({
      entries: [],
      log: (date, kg) =>
        set(({ entries }) => ({
          entries: [...entries.filter((e) => e.date !== date), { date, kg }].sort((a, b) =>
            a.date < b.date ? -1 : 1,
          ),
        })),
      remove: (date) =>
        set(({ entries }) => ({ entries: entries.filter((e) => e.date !== date) })),
    }),
    { name: 'senaman-rumah:weight', version: 1 },
  ),
)

/** The weight used for calories. */
export const useWeightKg = () => useWeight((s) => s.entries.at(-1)?.kg ?? DEFAULT_WEIGHT_KG)

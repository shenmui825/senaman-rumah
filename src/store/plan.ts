import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Equipment, Focus } from '../data/catalog'
import { PLAN_DAYS } from '../lib/plan'
import type { Level } from '../lib/session'
import { useSessions } from './sessions'

/** What was actually done, kept so later changes to the plan do not rewrite the past. */
export type CompletedDay = { date: string; focus: Focus[]; minutes: number; kcal: number }

export type PlanState = {
  equipment: Equipment
  focus: Focus[]
  /** One entry per finished day, in order: index 0 is day 1. */
  completed: CompletedDay[]
}

type Store = {
  level: Level
  plans: Partial<Record<Level, PlanState>>
  setLevel: (level: Level) => void
  /** Starts the level's plan, or re-plans its remaining days with a new choice. */
  configure: (level: Level, equipment: Equipment, focus: Focus[]) => void
  completeDay: (level: Level, day: number, result: Omit<CompletedDay, 'date'>) => void
  restart: (level: Level) => void
}

export const currentDay = (plan: PlanState) => plan.completed.length + 1

export const usePlan = create<Store>()(
  persist(
    (set) => ({
      level: 1,
      plans: {},
      setLevel: (level) => set({ level }),
      configure: (level, equipment, focus) => {
        useSessions.getState().clear(`plan-${level}`)
        set(({ plans }) => ({
          plans: {
            ...plans,
            [level]: { equipment, focus, completed: plans[level]?.completed ?? [] },
          },
        }))
      },
      completeDay: (level, day, result) =>
        set(({ plans }) => {
          const plan = plans[level]
          // Only the current day counts, so a repeated tap cannot skip ahead.
          if (!plan || day !== currentDay(plan) || day > PLAN_DAYS) return {}
          const entry = { ...result, date: new Date().toISOString() }
          return { plans: { ...plans, [level]: { ...plan, completed: [...plan.completed, entry] } } }
        }),
      restart: (level) => {
        useSessions.getState().clear(`plan-${level}`)
        set(({ plans }) => ({
          plans: { ...plans, [level]: plans[level] && { ...plans[level], completed: [] } },
        }))
      },
    }),
    { name: 'senaman-rumah:plan', version: 1 },
  ),
)

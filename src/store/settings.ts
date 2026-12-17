import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { FOCUS_IDS, type Equipment, type Focus } from '../data/catalog'

type Settings = {
  equipment: Equipment
  /** Always kept in catalog order. */
  focus: Focus[]
  /** Beeps and spoken coaching in the player. */
  voice: boolean
  /** Daily workout target. */
  goalMinutes: number
  setEquipment: (equipment: Equipment) => void
  toggleFocus: (focus: Focus) => void
  toggleVoice: () => void
  setGoalMinutes: (minutes: number) => void
}

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      equipment: 'dumbbell',
      focus: [],
      voice: true,
      goalMinutes: 30,
      setEquipment: (equipment) => set({ equipment }),
      setGoalMinutes: (goalMinutes) => set({ goalMinutes }),
      toggleVoice: () => set(({ voice }) => ({ voice: !voice })),
      toggleFocus: (id) =>
        set(({ focus }) => ({
          focus: FOCUS_IDS.filter((f) => focus.includes(f) !== (f === id)),
        })),
    }),
    { name: 'senaman-rumah:settings', version: 1 },
  ),
)

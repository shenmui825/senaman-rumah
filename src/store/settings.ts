import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { FOCUS_IDS, type Equipment, type Focus } from '../data/catalog'

type Settings = {
  equipment: Equipment
  /** Always kept in catalog order. */
  focus: Focus[]
  setEquipment: (equipment: Equipment) => void
  toggleFocus: (focus: Focus) => void
}

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      equipment: 'dumbbell',
      focus: [],
      setEquipment: (equipment) => set({ equipment }),
      toggleFocus: (id) =>
        set(({ focus }) => ({
          focus: FOCUS_IDS.filter((f) => focus.includes(f) !== (f === id)),
        })),
    }),
    { name: 'senaman-rumah:settings', version: 1 },
  ),
)

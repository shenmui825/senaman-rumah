import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Sex } from '../lib/profile'

/** Who the user is. Everything is optional: '' or 0 means not given. Weight is in the weight log. */
export type Profile = {
  name: string
  sex: Sex | ''
  /** "YYYY-MM-DD" */
  birthDate: string
  heightCm: number
  targetKg: number
}

type Store = Profile & { save: (profile: Partial<Profile>) => void }

export const useProfile = create<Store>()(
  persist(
    (set) => ({
      name: '',
      sex: '',
      birthDate: '',
      heightCm: 0,
      targetKg: 0,
      save: (profile) => set(profile),
    }),
    { name: 'senaman-rumah:profile', version: 1 },
  ),
)

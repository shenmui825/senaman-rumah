import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Store = {
  /** Exercise ids. */
  favourites: string[]
  /** By exercise id; exercises without a note have no entry. */
  notes: Record<string, string>
  toggleFavourite: (id: string) => void
  setNote: (id: string, text: string) => void
}

/** What the user adds to exercises. */
export const usePersonal = create<Store>()(
  persist(
    (set) => ({
      favourites: [],
      notes: {},
      toggleFavourite: (id) =>
        set(({ favourites }) => ({
          favourites: favourites.includes(id)
            ? favourites.filter((f) => f !== id)
            : [...favourites, id],
        })),
      setNote: (id, text) =>
        set(({ notes: { [id]: _, ...rest } }) => ({
          notes: text.trim() ? { ...rest, [id]: text.trim() } : rest,
        })),
    }),
    { name: 'senaman-rumah:personal', version: 1 },
  ),
)

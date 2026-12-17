import { dayKey } from '../lib/dates'
import { makeBackup, parseBackup, type Backup, type Saved } from '../lib/backup'
import { useHistory } from './history'
import { usePersonal } from './personal'
import { usePlan } from './plan'
import { useProfile } from './profile'
import { useSessions } from './sessions'
import { useSettings } from './settings'
import { useWeight } from './weight'

const STORES = [
  useHistory,
  usePersonal,
  usePlan,
  useProfile,
  useSessions,
  useSettings,
  useWeight,
]
const keyOf = (store: (typeof STORES)[number]) => store.persist.getOptions().name!

/** Saves everything to a file: through the share sheet where it takes one, else as a download. */
export async function exportBackup() {
  const data: Record<string, Saved> = {}
  for (const store of STORES) {
    const saved = localStorage.getItem(keyOf(store))
    if (saved) data[keyOf(store)] = JSON.parse(saved)
  }
  const text = JSON.stringify(makeBackup(data, dayKey()))
  const file = new File([text], `senaman-rumah-${dayKey()}.json`, { type: 'application/json' })

  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      return await navigator.share({ files: [file] })
    } catch (error) {
      if ((error as Error).name === 'AbortError') return // closed by the user
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}

export const readBackup = (text: string) =>
  parseBackup(
    text,
    Object.fromEntries(
      STORES.map((store) => [
        keyOf(store),
        { state: { ...store.getInitialState() }, version: store.persist.getOptions().version! },
      ]),
    ),
  )

/** Removes everything, then opens the app afresh so that every store reads what is saved now. */
function replaceAll(data: Backup['data']) {
  for (const store of STORES) localStorage.removeItem(keyOf(store))
  for (const [key, saved] of Object.entries(data)) localStorage.setItem(key, JSON.stringify(saved))
  location.hash = '#/latihan'
  location.reload()
}

export const restoreBackup = (backup: Backup) => replaceAll(backup.data)
export const deleteEverything = () => replaceAll({})

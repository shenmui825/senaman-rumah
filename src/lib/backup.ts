// Backup files: every saved store, as it is kept in localStorage, in one JSON file.

const APP = 'senaman-rumah'

/** One store as Zustand's `persist` writes it. */
export type Saved = { state: Record<string, unknown>; version: number }

export type Backup = { app: typeof APP; date: string; data: Record<string, Saved> }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const kind = (value: unknown) => (Array.isArray(value) ? 'array' : typeof value)

export const makeBackup = (data: Record<string, Saved>, date: string): Backup => ({
  app: APP,
  date,
  data,
})

/**
 * Reads a backup file, or gives undefined if it is not one this version can use. `current` is each
 * store as it starts out: every field in the file must be of the same kind, as a wrong one would
 * stop the app from opening.
 */
export function parseBackup(text: string, current: Record<string, Saved>): Backup | undefined {
  let file: unknown
  try {
    file = JSON.parse(text)
  } catch {
    return undefined
  }
  if (!isRecord(file) || file.app !== APP || typeof file.date !== 'string' || !isRecord(file.data))
    return undefined

  const data: Record<string, Saved> = {}
  for (const [key, saved] of Object.entries(file.data)) {
    const store = current[key]
    if (!store || !isRecord(saved) || !isRecord(saved.state)) return undefined
    if (typeof saved.version !== 'number' || saved.version > store.version) return undefined
    for (const [field, value] of Object.entries(saved.state))
      if (field in store.state && kind(value) !== kind(store.state[field])) return undefined
    data[key] = { state: saved.state, version: saved.version }
  }
  return Object.keys(data).length ? makeBackup(data, file.date) : undefined
}

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { FOCUS_IDS, knownFocus, type Equipment, type Focus } from '../data/catalog'
import { READY_SECONDS } from '../lib/player'
import type { VoiceSource } from '../lib/coach'
import type { Tone } from '../lib/speech'

type Settings = {
  equipment: Equipment
  /** Always kept in catalog order. */
  focus: Focus[]
  /** Sounds in the player. `muted` silences both without forgetting which are wanted. */
  beeps: boolean
  voice: boolean
  muted: boolean
  /** The recorded voice, or the device's own. */
  voiceSource: VoiceSource
  /** How deep the coach sounds where the device has no man's voice. */
  tone: Tone
  /** Seconds between sets; 0 follows the level. */
  restSeconds: number
  /** Lead-in before a set that does not follow a rest. */
  readySeconds: number
  /** Daily workout target. */
  goalMinutes: number
  setEquipment: (equipment: Equipment) => void
  toggleFocus: (focus: Focus) => void
  toggleMuted: () => void
  /** Turning a sound on also unmutes. */
  setSound: (sound: 'beeps' | 'voice', on: boolean) => void
  setTone: (tone: Tone) => void
  setVoiceSource: (source: VoiceSource) => void
  setRestSeconds: (seconds: number) => void
  setReadySeconds: (seconds: number) => void
  setGoalMinutes: (minutes: number) => void
}

/** In v1 `voice` was one switch for every sound. */
export function migrateSettings(saved: unknown) {
  const old = saved as Settings
  return { ...old, beeps: true, voice: true, muted: old.voice === false }
}

/** What is stored over the defaults, keeping only focus ids that exist. */
export function mergeSettings<T extends { focus: Focus[] }>(saved: unknown, current: T): T {
  const state = { ...current, ...(saved as Partial<T>) }
  return { ...state, focus: knownFocus(Array.isArray(state.focus) ? state.focus : []) }
}

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      equipment: 'dumbbell',
      focus: [],
      beeps: true,
      voice: true,
      muted: false,
      tone: 'normal',
      voiceSource: 'recorded',
      restSeconds: 0,
      readySeconds: READY_SECONDS,
      goalMinutes: 30,
      setEquipment: (equipment) => set({ equipment }),
      setGoalMinutes: (goalMinutes) => set({ goalMinutes }),
      toggleMuted: () =>
        set(({ muted, beeps, voice }) =>
          // Unmuting must always be heard, even if both were turned off in Tetapan.
          muted || (!beeps && !voice)
            ? { muted: false, ...(!beeps && !voice && { beeps: true, voice: true }) }
            : { muted: true },
        ),
      setSound: (sound, on) =>
        set(({ muted, beeps, voice }) => {
          // While muted both show as off, so turning one on must not bring back the other.
          const now = muted ? { beeps: false, voice: false } : { beeps, voice }
          return { ...now, [sound]: on, muted: false }
        }),
      setTone: (tone) => set({ tone }),
      setVoiceSource: (voiceSource) => set({ voiceSource }),
      setRestSeconds: (restSeconds) => set({ restSeconds }),
      setReadySeconds: (readySeconds) => set({ readySeconds }),
      toggleFocus: (id) =>
        set(({ focus }) => ({
          focus: FOCUS_IDS.filter((f) => focus.includes(f) !== (f === id)),
        })),
    }),
    {
      name: 'senaman-rumah:settings',
      version: 2,
      migrate: migrateSettings,
      // Whatever is stored, the chosen focus is only ever ids that exist.
      merge: mergeSettings,
    },
  ),
)

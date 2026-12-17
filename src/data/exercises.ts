import type { Equipment, Focus, Muscle } from './catalog'
import data from './exercises.json'

/** `src` and `poster` are paths under public/, e.g. "video/backward-lunge.mp4". */
export type Media =
  | { type: '3d' }
  | { type: 'image'; src: string }
  | { type: 'video'; src: string; poster?: string }

export type Exercise = {
  id: string
  name: string
  equipment: Equipment
  focus: Focus[]
  primary: Muscle[]
  secondary: Muscle[]
  /** Total reps. With `perSide`, half are done on each side. */
  reps?: number
  /** Hold time, for exercises that are not counted in reps. */
  seconds?: number
  perSide?: boolean
  /** With `perSide`: finish one side, then the other, instead of alternating. */
  switchSides?: boolean
  met: number
  preparation: string[]
  tips: string[]
  /** Key of a mannequin animation, or null until one exists. */
  animation: string | null
  /** What the player shows. Defaults to the 3D mannequin. */
  media?: Media
  /** Drawings to show instead of the built-in muscle map. Paths under public/. */
  muscleArt?: { front: string; back: string }
  videoUrl?: string
}

// The JSON's string values are checked against the catalog by scripts/check-data.ts.
export const EXERCISES = data as Exercise[]

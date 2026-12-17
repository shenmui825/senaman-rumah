import type { Animation } from '../three/pose'
import data from './animations.json'

// Checked by scripts/check-data.ts.
const ANIMATIONS = data as unknown as Record<string, Animation>

/** Exercises without an animation yet stand still, breathing. */
export const getAnimation = (key: string | null) => ANIMATIONS[key ?? 'idle'] ?? ANIMATIONS.idle

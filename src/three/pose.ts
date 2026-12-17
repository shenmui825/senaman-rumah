// Animation data format and sampling. No Three.js here, so it is cheap to import and test.

/**
 * Joint angles in degrees, 0 being upright with arms down. Positive means:
 *   flex     bend forward (hip: thigh up, shoulder: arm forward, spine: lean forward)
 *   abduct   out to the side
 *   rotate   hip/shoulder/wrist turned outwards; spine.twist turns to the left
 *   knee, elbow   bend;  ankle   toes towards the shin
 *   root.pitch    whole body tipped forward (90 is face down, -90 is on the back)
 */
export const CENTRE_CHANNELS = [
  'root.pitch',
  'spine.flex',
  'spine.twist',
  'spine.side',
  'neck.flex',
] as const
export const SIDE_CHANNELS = [
  'shoulder.flex',
  'shoulder.abduct',
  'shoulder.rotate',
  'elbow',
  'wrist.rotate',
  'hip.flex',
  'hip.abduct',
  'hip.rotate',
  'knee',
  'ankle',
] as const

export type Side = 'L' | 'R'
/** Side channels move both sides together, or one with ".L" / ".R" added. */
export type Pose = Record<string, number>
/**
 * What stays in place: one foot, both feet (flat, knees over the toes) or the balls of both feet.
 * With both feet, `hip.abduct` and `hip.rotate` set how wide they stand and how far the toes turn out.
 */
export type Anchor = Side | 'feet' | 'toes'
export type View = 'front' | 'side' | 'back'

export type Animation = {
  /** Camera preset that shows the movement best. */
  view: View
  /** Pose that every keyframe starts from. */
  base: Pose
  /** One rep, with `at` running from 0 to 1. */
  keyframes: { at: number; pose: Pose }[]
  /** Swap left and right on every other rep. */
  alternate?: boolean
  /** Without one, the body just rests on the floor. */
  anchor?: Anchor
  /** Hold one dumbbell in both hands, rather than one in each. */
  dumbbells?: 1
  /** Metres of height to keep in view, if more than standing needs. */
  height?: number
  /** Moves the figure forwards (metres), to keep a travelling movement in frame. */
  shift?: number
}

export const isChannel = (key: string) =>
  (CENTRE_CHANNELS as readonly string[]).includes(key) ||
  (SIDE_CHANNELS as readonly string[]).includes(key.replace(/\.[LR]$/, ''))

/** Writes "knee" as "knee.L" and "knee.R", with one-sided values winning. */
function expand(...poses: Pose[]): Pose {
  const out: Pose = {}
  for (const pose of poses) {
    const entries = Object.entries(pose)
    for (const [key, value] of entries)
      if ((SIDE_CHANNELS as readonly string[]).includes(key))
        out[`${key}.L`] = out[`${key}.R`] = value
    for (const [key, value] of entries)
      if (!(SIDE_CHANNELS as readonly string[]).includes(key)) out[key] = value
  }
  return out
}

const otherSide = (side: Side): Side => (side === 'L' ? 'R' : 'L')

function mirror(pose: Pose): Pose {
  return Object.fromEntries(
    Object.entries(pose).map(([key, value]) => {
      const side = key.match(/\.([LR])$/)?.[1] as Side | undefined
      if (side) return [key.slice(0, -1) + otherSide(side), value]
      return [key, key === 'spine.twist' || key === 'spine.side' ? -value : value]
    }),
  )
}

const ease = (x: number) => x * x * (3 - 2 * x)

/** The pose at `reps` reps into the movement, e.g. 1.5 is halfway through the second. */
export function samplePose(animation: Animation, reps: number): { pose: Pose; anchor?: Anchor } {
  const { keyframes, base, alternate, anchor } = animation
  const rep = Math.floor(reps)
  const phase = reps - rep

  const next = Math.max(1, keyframes.findIndex((k) => k.at > phase))
  const [a, b] = [keyframes[next - 1], keyframes[next]]
  const from = expand(base, a.pose)
  const to = expand(base, b.pose)
  const mix = ease((phase - a.at) / (b.at - a.at))

  const pose: Pose = {}
  for (const key of new Set([...Object.keys(from), ...Object.keys(to)]))
    pose[key] = (from[key] ?? 0) + ((to[key] ?? 0) - (from[key] ?? 0)) * mix

  return alternate && rep % 2
    ? { pose: mirror(pose), anchor: anchor === 'L' || anchor === 'R' ? otherSide(anchor) : anchor }
    : { pose, anchor }
}

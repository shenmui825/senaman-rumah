// Animation data format and sampling. No Three.js here, so it is cheap to import and test.

/**
 * Joint angles in degrees, 0 being upright with arms down. Positive means:
 *   flex     bend forward (hip: thigh up, shoulder: arm forward, spine: lean forward)
 *   abduct   out to the side
 *   rotate   hip/shoulder/wrist turned outwards; spine.twist turns to the left
 *   knee, elbow   bend;  ankle   toes towards the shin
 *   root.pitch    whole body tipped forward (90 is face down, -90 is on the back)
 *   root.roll     whole body tipped to its left
 *
 * A pose with `hand.z` or `foot.z` puts the hand or foot in place, and the arm or leg follows; its
 * shoulder/elbow/wrist or hip/knee/ankle angles are then ignored. Give these in `base`:
 *   hand.x, hand.y, hand.z   the wrist in metres: out from the middle, up, forward
 *   hand.flat     1 for palm on the floor, 0 for a hand in line with the forearm
 *   hand.turn     a flat hand's fingers turned outwards
 *   hand.grip     where the thumb points otherwise: 0 to the head, 90 to the other hand
 *   elbow.out     elbow points to the feet at 0, straight out at 90
 *   foot.x, foot.y, foot.z   the ankle in metres, with y above a flat foot
 *   foot.turn, foot.tip      toes turned outwards, toes pointed down
 *   knee.out      knee points to the body's front at 0, straight out at 90
 * Forward and zero are where the figure stands; lying without an anchor, the hips are at zero.
 */
export const CENTRE_CHANNELS = [
  'root.pitch',
  'root.roll',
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
  'hand.x',
  'hand.y',
  'hand.z',
  'hand.flat',
  'hand.turn',
  'hand.grip',
  'elbow.out',
  'foot.x',
  'foot.y',
  'foot.z',
  'foot.turn',
  'foot.tip',
  'knee.out',
] as const

export type Side = 'L' | 'R'
/** Side channels move both sides together, or one with ".L" / ".R" added. */
export type Pose = Record<string, number>
/**
 * What stays in place: one foot, both feet (flat, knees over the toes) or the balls of both feet.
 * With both feet, `hip.abduct` and `hip.rotate` set how wide they stand and how far the toes turn out.
 * `shoulders` keeps them in place along the floor while the hips rise.
 */
export type Anchor = Side | 'feet' | 'toes' | 'shoulders'
/** Dumbbells held: none, one in both hands, one in each, or one in the left or right hand. */
export type Holding = 0 | 1 | 2 | Side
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
  /** Hold one dumbbell in both hands, or in the left or right, rather than one in each. */
  dumbbells?: Holding
  /** Stands a chair here: metres to the left of the middle, and forward. */
  chair?: [number, number]
  /** Metres of height to keep in view, if not what standing needs. Under 2 also looks down more. */
  height?: number
  /** Metres of width to keep in view, if more than usual. */
  width?: number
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

export const otherSide = (side: Side): Side => (side === 'L' ? 'R' : 'L')

function mirror(pose: Pose): Pose {
  return Object.fromEntries(
    Object.entries(pose).map(([key, value]) => {
      const side = key.match(/\.([LR])$/)?.[1] as Side | undefined
      if (side) return [key.slice(0, -1) + otherSide(side), value]
      return [key, ['spine.twist', 'spine.side', 'root.roll'].includes(key) ? -value : value]
    }),
  )
}

const ease = (x: number) => x * x * (3 - 2 * x)

/**
 * The pose at `reps` reps into the movement, e.g. 1.5 is halfway through the second.
 * `swapped` does it on the other side.
 */
export function samplePose(
  animation: Animation,
  reps: number,
  swapped = false,
): { pose: Pose; anchor?: Anchor } {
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

  return (!!alternate && rep % 2 === 1) !== swapped
    ? { pose: mirror(pose), anchor: anchor === 'L' || anchor === 'R' ? otherSide(anchor) : anchor }
    : { pose, anchor }
}

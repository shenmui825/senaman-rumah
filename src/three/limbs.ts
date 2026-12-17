import { MathUtils, Matrix4, Quaternion, Vector3, type Object3D } from 'three'
import type { Pose, Side } from './pose'

// Puts hands and feet at set places, bending the arm or leg to suit (two-bone inverse kinematics).

/**
 * A joint, and how its object lies when the limb hangs straight down: the turn from a frame with
 * y up the limb and z to the front.
 */
export type LimbJoint = { object: Object3D; zero: Quaternion }
/** Shoulder, elbow, wrist or hip, knee, ankle. */
export type Limb = [LimbJoint, LimbJoint, LimbJoint]

const rad = MathUtils.degToRad
const SIDES = ['L', 'R'] as const

export const handIsPlaced = (pose: Pose, side: Side) => pose[`hand.z.${side}`] !== undefined
export const footIsPlaced = (pose: Pose, side: Side) => pose[`foot.z.${side}`] !== undefined

const turnOf = (o: Object3D) => o.getWorldQuaternion(new Quaternion())
const placeOf = (o: Object3D) => o.getWorldPosition(new Vector3())

/** Turns a joint so that its limb frame lies as `frame` in the world. */
function orient({ object, zero }: LimbJoint, frame: Quaternion) {
  object.quaternion.copy(turnOf(object.parent!).invert()).multiply(frame).multiply(zero)
  object.updateMatrixWorld(true)
}

/** A frame with its y axis along `up` and z as near to `front` as that allows. */
function frameOf(up: Vector3, front: Vector3) {
  const y = up.clone().normalize()
  const z = front.clone().projectOnPlane(y).normalize()
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(y.clone().cross(z), y, z))
}

/** Bends the limb so that its end is at `target`, or as near as it reaches; the middle points to `pole`. */
function reach(limb: Limb, target: Vector3, pole: Vector3, bendsBack: boolean) {
  const [a, b, c] = limb.map((j) => placeOf(j.object))
  const upper = a.distanceTo(b)
  const lower = b.distanceTo(c)
  const along = target.clone().sub(a)
  const distance = MathUtils.clamp(along.length(), Math.abs(upper - lower) + 0.01, (upper + lower) * 0.9995)
  along.normalize()
  const aside = pole.clone().projectOnPlane(along).normalize()
  const cos = (upper ** 2 + distance ** 2 - lower ** 2) / (2 * upper * distance)
  const middle = along
    .clone()
    .multiplyScalar(upper * cos)
    .addScaledVector(aside, upper * Math.sqrt(1 - cos ** 2))
  const end = along.multiplyScalar(distance)
  // An elbow points away from the front of the arm, a knee towards the front of the leg.
  const front = bendsBack ? aside.negate() : aside
  const first = frameOf(middle.clone().negate(), front)
  const second = frameOf(middle.sub(end), front)
  orient(limb[0], first)
  orient(limb[1], second)
  return second
}

/**
 * Hands go to `hand.x/y/z` (metres; x outwards from the middle, the wrist being placed) and feet to
 * `foot.x/y/z` (the ankle, with y above a flat foot), measured in the figure's root.
 */
export function placeLimbs(
  root: Object3D,
  body: Object3D,
  arms: Record<Side, Limb>,
  legs: Record<Side, Limb>,
  ankleHeight: number,
  pose: Pose,
) {
  const world = (v: Vector3) => v.applyQuaternion(turnOf(root))
  const inBody = (v: Vector3) => v.applyQuaternion(turnOf(body))

  for (const side of SIDES) {
    const s = side === 'L' ? 1 : -1
    const get = (channel: string) => pose[`${channel}.${side}`] ?? 0

    if (footIsPlaced(pose, side)) {
      const target = root.localToWorld(
        new Vector3(get('foot.x') * s, get('foot.y') + ankleHeight, get('foot.z')),
      )
      const out = rad(get('knee.out'))
      reach(legs[side], target, inBody(new Vector3(Math.sin(out) * s, 0, Math.cos(out))), false)
      const yaw = rad(get('foot.turn')) * s
      const tip = rad(get('foot.tip'))
      const foot = new Quaternion()
        .setFromAxisAngle(new Vector3(0, 1, 0), yaw)
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), tip))
      orient(legs[side][2], turnOf(root).multiply(foot))
    }

    if (handIsPlaced(pose, side)) {
      const target = root.localToWorld(new Vector3(get('hand.x') * s, get('hand.y'), get('hand.z')))
      const out = rad(get('elbow.out'))
      const pole = inBody(new Vector3(Math.sin(out) * s, -Math.cos(out), 0))
      const [, elbow, wrist] = arms[side]
      const forearm = reach(arms[side], target, pole, true)

      // Holding something: the hand follows the forearm, turned so that the thumb points as asked.
      const grip = rad(get('hand.grip'))
      const thumb = inBody(new Vector3(-Math.sin(grip) * s, Math.cos(grip), 0))
      const held = frameOf(new Vector3(0, 1, 0).applyQuaternion(forearm), thumb)
      // On the floor: palm down, fingers to the front.
      const yaw = rad(get('hand.turn'))
      const fingers = world(new Vector3(Math.sin(yaw) * s, 0, Math.cos(yaw)))
      const inwards = world(new Vector3(-Math.cos(yaw) * s, 0, Math.sin(yaw)))
      const flat = frameOf(fingers.negate(), inwards)
      const hand = held.slerp(flat, MathUtils.clamp(get('hand.flat'), 0, 1))

      // The forearm shares the twist, so the wrist does not wring.
      const turned = forearm.clone().invert().multiply(hand)
      const twist = 2 * Math.atan2(turned.y, turned.w)
      const near = MathUtils.euclideanModulo(twist + Math.PI, Math.PI * 2) - Math.PI
      const share = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), near * 0.6)
      orient(elbow, forearm.clone().multiply(share))
      orient(wrist, hand)
    }
  }
}

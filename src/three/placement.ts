import { MathUtils, Quaternion, Vector3, type Object3D } from 'three'
import { footIsPlaced, handIsPlaced, placeLimbs, type Limb } from './limbs'
import type { Anchor, Pose, Side } from './pose'

// Where a posed figure stands. Shared by both figures, whose joints hang from `body`.

export type Leg = {
  sign: 1 | -1
  hip: Object3D
  knee: Object3D
  ankle: Object3D
  /** The same three, for placing the foot. */
  limb: Limb
  /** The ball of the foot: a joint that can bend, or just a marker. */
  toe: Object3D
  /** Height of the ankle and the toe when the foot is flat on the floor. */
  ankleHeight: number
  toeHeight: number
}
export type Frame = {
  root: Object3D
  body: Object3D
  legs: Record<Side, Leg>
  arms: Record<Side, Limb>
  /** Points that may touch the floor. */
  contacts: Object3D[]
}

const UP = new Vector3(0, 1, 0)
const FORWARD = new Vector3(0, 0, 1)
const SIDES = ['L', 'R'] as const
const SHOULDERS_TO_HIPS = 0.49

/** Turns a joint to face straight ahead and level, or `yaw` radians to the left of that. */
function level(joint: Object3D, yaw = 0) {
  const parent = joint.parent!.getWorldQuaternion(new Quaternion())
  joint.quaternion.copy(parent.invert()).multiply(new Quaternion().setFromAxisAngle(UP, yaw))
}

export function lowestContact({ root, contacts }: Frame, counts = (_: Object3D) => true) {
  const p = new Vector3()
  return Math.min(...contacts.filter(counts).map((c) => root.worldToLocal(c.getWorldPosition(p)).y))
}

function isPartOf(object: Object3D, ancestor: Object3D) {
  for (let o: Object3D | null = object; o; o = o.parent) if (o === ancestor) return true
  return false
}

export function placeOnFloor(frame: Frame, pose: Pose, anchor?: Anchor) {
  const { root, body, legs, arms } = frame
  const at = (o: Object3D) => root.worldToLocal(o.getWorldPosition(new Vector3()))
  const middle = (a: Object3D, b: Object3D) => at(a).add(at(b)).multiplyScalar(0.5)
  const hips = () => middle(legs.L.hip, legs.R.hip)
  const shoulders = () => middle(arms.L[0].object, arms.R[0].object)
  const { x: pitch, z: roll } = body.rotation
  body.position.set(0, 0, 0)
  body.rotation.set(0, 0, 0)
  root.updateMatrixWorld(true)
  const hipsAtRest = hips()
  body.rotation.set(pitch, 0, roll)
  root.updateMatrixWorld(true)

  if (anchor === 'feet') {
    plantFeet(frame, pose, at)
  } else if (anchor === 'toes') {
    for (const { toe } of [legs.L, legs.R]) level(toe)
    const { toe, ankle, toeHeight, ankleHeight } = legs.L
    // With the foot flat and the ankle at z = 0, the ball of the foot is this far forward.
    const drop = ankleHeight - toeHeight
    const foot = at(toe).sub(at(ankle))
    const reach = Math.sqrt(foot.lengthSq() - drop ** 2 - foot.x ** 2)
    body.position.set(0, toeHeight - at(toe).y, reach - at(toe).z)
  } else if (anchor === 'L' || anchor === 'R') {
    const { ankle, hip, ankleHeight } = legs[anchor]
    level(ankle)
    body.position.set(at(hip).x - at(ankle).x, ankleHeight - at(ankle).y, -at(ankle).z)
  } else {
    // Limbs with a place of their own do not hold the body up.
    const placed = [
      ...SIDES.filter((s) => handIsPlaced(pose, s)).map((s) => arms[s][0].object),
      ...SIDES.filter((s) => footIsPlaced(pose, s)).map((s) => legs[s].hip),
    ]
    body.position.y = -lowestContact(frame, (c) => !placed.some((limb) => isPartOf(c, limb)))
    if (anchor === 'shoulders') body.position.z = -SHOULDERS_TO_HIPS - shoulders().z
    else body.position.z = hipsAtRest.z - hips().z
    body.position.x = -hips().x
  }
  root.updateMatrixWorld(true)

  placeLimbs(root, body, arms, { L: legs.L.limb, R: legs.R.limb }, legs.L.ankleHeight, pose)
  root.updateMatrixWorld(true)
}

/**
 * Keeps both feet flat and still. The pose bends the legs straight ahead; here each leg is swung from
 * the hip so that the foot stays where `hip.abduct` put it at the start, with the knee over the toes.
 */
function plantFeet({ body, legs }: Frame, pose: Pose, at: (o: Object3D) => Vector3) {
  const place = new Vector3()
  for (const side of ['L', 'R'] as const) {
    const { sign, hip, knee, ankle, ankleHeight } = legs[side]
    const yaw = MathUtils.degToRad(pose[`hip.rotate.${side}`] ?? 0) * sign
    const spread = MathUtils.degToRad(pose[`hip.abduct.${side}`] ?? 0)
    const length = at(hip).distanceTo(at(knee)) + at(knee).distanceTo(at(ankle))

    const leg = at(ankle).sub(at(hip))
    const out = length * Math.sin(spread)
    const height = Math.sqrt(leg.y ** 2 - out ** 2)
    const goal = new Vector3(out * sign, -height, leg.z)

    const from = leg.clone().normalize()
    const to = goal.clone().normalize()
    const swing = new Quaternion().setFromUnitVectors(from, to)
    const kneeNow = FORWARD.clone().projectOnPlane(from).applyQuaternion(swing).normalize()
    const kneeGoal = FORWARD.clone().applyAxisAngle(UP, yaw).projectOnPlane(to).normalize()
    const roll = Math.atan2(kneeNow.clone().cross(kneeGoal).dot(to), kneeNow.dot(kneeGoal))
    swing.premultiply(new Quaternion().setFromAxisAngle(to, roll))

    const parent = hip.parent!.getWorldQuaternion(new Quaternion())
    hip.quaternion.premultiply(parent.clone().invert().multiply(swing).multiply(parent))
    hip.updateMatrixWorld(true)
    level(ankle, yaw)
    place.set(0, ankleHeight + height - at(hip).y, -leg.z - at(hip).z)
  }
  body.position.copy(place) // both legs give the same answer, as they bend alike
}

/** Puts one dumbbell, held in both hands, upright between the palms. */
export function carry(dumbbell: Object3D, hands: Object3D[], chest: Object3D) {
  const body = dumbbell.parent!
  const [a, b] = hands.map((hand) => hand.getWorldPosition(new Vector3()))
  const tilt = chest.getWorldQuaternion(new Quaternion())
  // The hands cup the upper end.
  const middle = a.add(b).multiplyScalar(0.5).add(new Vector3(0, -0.085, 0).applyQuaternion(tilt))
  dumbbell.position.copy(body.worldToLocal(middle))
  dumbbell.quaternion.copy(body.getWorldQuaternion(new Quaternion()).invert()).multiply(tilt)
}

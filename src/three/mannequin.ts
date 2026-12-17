import {
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
} from 'three'
import type { Muscle } from '../data/catalog'
import { carry, lowestContact, placeOnFloor, type Frame } from './placement'
import type { Limb } from './limbs'
import type { Anchor, Pose, Side } from './pose'

// A stylised figure built only from primitives, about 1.75 m tall. It faces +z, its left is +x.

const SIDES: Side[] = ['L', 'R']
const rad = MathUtils.degToRad

export type MannequinColors = { body: string; trim: string; weight: string; muscle: string }
type Vec = [number, number, number]

const ball = new SphereGeometry(1, 28, 20)
const hexHead = new CylinderGeometry(1, 1, 1, 6)
const bar = new CylinderGeometry(1, 1, 1, 12)

type Joint = 'spine' | 'chest' | 'neck'
type SideJoint = 'shoulder' | 'elbow' | 'wrist' | 'hip' | 'knee' | 'ankle'

export class Mannequin {
  /** Add this to the scene. */
  readonly root = new Group()
  private body = new Group()
  private joints = {} as Record<Joint | `${SideJoint}.${Side}`, Group>
  private muscles = new Map<Muscle, MeshStandardMaterial>()
  private dumbbells: Group[] = []
  private single = new Group()
  /** Points that may touch the floor, as small empty markers on the body. */
  private contacts: Group[] = []
  private frame: Frame
  private bodyMaterial: MeshStandardMaterial
  private trimMaterial: MeshStandardMaterial
  private weightMaterial: MeshStandardMaterial
  private colors: MannequinColors

  constructor(colors: MannequinColors) {
    this.colors = colors
    this.bodyMaterial = new MeshStandardMaterial({ color: colors.body, roughness: 0.55 })
    this.trimMaterial = new MeshStandardMaterial({ color: colors.trim, roughness: 0.8 })
    this.weightMaterial = new MeshStandardMaterial({
      color: colors.weight,
      roughness: 0.45,
      metalness: 0.4,
    })
    this.root.add(this.body)
    this.build()
    this.buildDumbbell(this.single)
    this.body.add(this.single)
    this.frame = {
      root: this.root,
      body: this.body,
      contacts: this.contacts,
      legs: { L: this.leg('L'), R: this.leg('R') },
      arms: { L: this.chain('L', ['shoulder', 'elbow', 'wrist']), R: this.chain('R', ['shoulder', 'elbow', 'wrist']) },
    }
    this.setDumbbells(2)
  }

  private joint(name: Joint | `${SideJoint}.${Side}`, parent: Group, position: Vec) {
    const group = new Group()
    group.position.set(...position)
    parent.add(group)
    this.joints[name] = group
    return group
  }

  private mesh(parent: Group, geometry: Mesh['geometry'], material: MeshStandardMaterial) {
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = true
    parent.add(mesh)
    return mesh
  }

  /** An ellipsoid; `size` is its three radii. */
  private blob(parent: Group, at: Vec, size: Vec, material = this.bodyMaterial, tilt: Vec = [0, 0, 0]) {
    const mesh = this.mesh(parent, ball, material)
    mesh.position.set(...at)
    mesh.scale.set(...size)
    mesh.rotation.set(rad(tilt[0]), rad(tilt[1]), rad(tilt[2]))
  }

  private limb(parent: Group, radius: number, from: number, to: number) {
    const mesh = this.mesh(parent, new CapsuleGeometry(radius, to - from, 6, 18), this.bodyMaterial)
    mesh.position.y = -(from + to) / 2
  }

  private muscle(name: Muscle) {
    let material = this.muscles.get(name)
    if (!material) {
      material = new MeshStandardMaterial({ color: this.colors.body, roughness: 0.5 })
      this.muscles.set(name, material)
    }
    return material
  }

  private contact(parent: Group, at: Vec) {
    const marker = new Group()
    marker.position.set(...at)
    parent.add(marker)
    this.contacts.push(marker)
    return marker
  }

  private build() {
    const { body, bodyMaterial, trimMaterial } = this
    const m = (name: Muscle) => this.muscle(name)

    this.blob(body, [0, -0.01, 0], [0.152, 0.1, 0.1], trimMaterial)
    const spine = this.joint('spine', body, [0, 0.08, 0])
    this.blob(spine, [0, 0.07, 0], [0.125, 0.15, 0.085])
    const chest = this.joint('chest', spine, [0, 0.18, 0])
    this.blob(chest, [0, 0.1, 0], [0.165, 0.17, 0.1])
    const neck = this.joint('neck', chest, [0, 0.25, 0])
    this.limb(neck, 0.047, -0.07, 0.04)
    this.blob(neck, [0, 0.165, 0.012], [0.082, 0.112, 0.097])
    this.contact(body, [0, -0.01, 0.1])
    this.contact(body, [0, -0.045, -0.135])
    this.contact(body, [0, -0.11, -0.07])
    this.contact(neck, [0, 0.165, 0.1])
    this.contact(neck, [0, 0.165, -0.09])
    this.contact(chest, [0, 0.1, 0.12])
    this.contact(chest, [0, 0.1, -0.11])

    for (const side of SIDES) {
      const s = side === 'L' ? 1 : -1

      this.blob(body, [0.072 * s, -0.045, -0.062], [0.082, 0.092, 0.075], m('gluteal'))
      for (const y of [0.005, 0.073, 0.141])
        this.blob(spine, [0.037 * s, y, 0.073], [0.036, 0.035, 0.026], m('abs'))
      this.blob(spine, [0.098 * s, 0.06, 0.02], [0.04, 0.1, 0.062], m('obliques'), [0, 0, -8 * s])
      this.blob(spine, [0.04 * s, 0.06, -0.06], [0.038, 0.12, 0.034], m('lower-back'))
      this.blob(chest, [0.074 * s, 0.135, 0.07], [0.083, 0.062, 0.042], m('chest'), [0, 14 * s, 6 * s])
      this.blob(chest, [0.085 * s, 0.08, -0.06], [0.078, 0.125, 0.045], m('upper-back'), [0, 0, -10 * s])
      this.blob(chest, [0.07 * s, 0.215, -0.022], [0.092, 0.042, 0.052], m('trapezius'), [0, 0, -22 * s])

      const shoulder = this.joint(`shoulder.${side}`, chest, [0.188 * s, 0.18, 0])
      this.blob(shoulder, [0.006 * s, -0.012, 0.014], [0.059, 0.072, 0.054], m('front-deltoids'))
      this.blob(shoulder, [0.002 * s, -0.012, -0.024], [0.054, 0.066, 0.046], m('back-deltoids'))
      this.limb(shoulder, 0.038, 0.05, 0.27)
      this.blob(shoulder, [0, -0.16, 0.02], [0.036, 0.085, 0.032], m('biceps'))
      this.blob(shoulder, [0, -0.15, -0.02], [0.037, 0.1, 0.033], m('triceps'))

      const elbow = this.joint(`elbow.${side}`, shoulder, [0, -0.29, 0])
      this.limb(elbow, 0.029, 0, 0.24)
      this.blob(elbow, [0, 0, 0], [0.036, 0.036, 0.036])
      this.contact(elbow, [0, -0.036, -0.01])
      this.blob(elbow, [0, -0.085, 0.002], [0.04, 0.095, 0.039], m('forearm'))

      const wrist = this.joint(`wrist.${side}`, elbow, [0, -0.25, 0])
      this.blob(wrist, [0, -0.055, 0], [0.026, 0.052, 0.04])
      this.contact(wrist, [0, -0.1, 0])
      this.addDumbbell(wrist)

      const hip = this.joint(`hip.${side}`, body, [0.092 * s, -0.03, 0])
      this.blob(hip, [0, -0.07, 0], [0.083, 0.13, 0.088], trimMaterial)
      this.limb(hip, 0.056, 0.08, 0.4)
      this.blob(hip, [0.004 * s, -0.215, 0.024], [0.066, 0.175, 0.055], m('quadriceps'))
      this.blob(hip, [0, -0.225, -0.026], [0.058, 0.165, 0.046], m('hamstring'))

      const knee = this.joint(`knee.${side}`, hip, [0, -0.43, 0])
      this.blob(knee, [0, 0, 0.004], [0.05, 0.053, 0.052])
      this.limb(knee, 0.036, 0.03, 0.4)
      this.blob(knee, [0, -0.135, -0.022], [0.048, 0.115, 0.043], m('calves'))
      this.contact(knee, [0, 0, 0.056])

      const ankle = this.joint(`ankle.${side}`, knee, [0, -0.42, 0])
      this.blob(ankle, [0, 0, 0], [0.038, 0.045, 0.042], bodyMaterial)
      const shoe = this.mesh(ankle, new CapsuleGeometry(0.036, 0.15, 6, 18), trimMaterial)
      shoe.rotation.x = Math.PI / 2
      shoe.position.set(0, -0.034, 0.058)
      shoe.scale.x = 1.15
      this.contact(ankle, [0, -0.07, 0.135]).name = 'toe'
      this.contact(ankle, [0, -0.07, -0.02])
      this.contact(ankle, [0.04 * s, -0.04, 0.05])
    }
  }

  private chain(side: Side, names: [SideJoint, SideJoint, SideJoint]) {
    return names.map((name) => ({
      object: this.joints[`${name}.${side}`],
      zero: new Quaternion(),
    })) as unknown as Limb
  }

  private leg(side: Side) {
    const [hip, knee, ankle] = (['hip', 'knee', 'ankle'] as const).map((j) => this.joints[`${j}.${side}`])
    const sign: 1 | -1 = side === 'L' ? 1 : -1
    return { sign, hip, knee, ankle, limb: this.chain(side, ['hip', 'knee', 'ankle']), toe: ankle.getObjectByName('toe')!, ankleHeight: 0.07, toeHeight: 0 }
  }

  private addDumbbell(wrist: Group) {
    const dumbbell = new Group()
    dumbbell.position.set(0, -0.068, 0)
    dumbbell.rotation.x = Math.PI / 2
    this.buildDumbbell(dumbbell)
    wrist.add(dumbbell)
    this.dumbbells.push(dumbbell)
  }

  private buildDumbbell(dumbbell: Group) {
    this.mesh(dumbbell, bar, this.weightMaterial).scale.set(0.013, 0.16, 0.013)
    for (const end of [1, -1]) {
      const head = this.mesh(dumbbell, hexHead, this.weightMaterial)
      head.scale.set(0.052, 0.062, 0.052)
      head.position.y = 0.09 * end
    }
  }

  /** None, one held in both hands, or one in each. */
  setDumbbells(count: 0 | 1 | 2) {
    this.single.visible = count === 1
    for (const d of this.dumbbells) d.visible = count === 2
  }

  /** Primary muscles in full colour, secondary ones half way to it. */
  highlight(primary: readonly Muscle[], secondary: readonly Muscle[]) {
    const body = new Color(this.colors.body)
    const lit = new Color(this.colors.muscle)
    for (const [name, material] of this.muscles) {
      const amount = primary.includes(name) ? 1 : secondary.includes(name) ? 0.4 : 0
      material.color.copy(body).lerp(lit, amount)
      material.emissive.copy(lit).multiplyScalar(amount * 0.35)
    }
  }

  setPose(pose: Pose, anchor?: Anchor) {
    const angle = (key: string) => rad(pose[key] ?? 0)
    const { joints, body } = this
    const planted = anchor === 'feet' // placeOnFloor spreads the legs

    body.rotation.set(angle('root.pitch'), 0, -angle('root.roll'))
    // The bend is shared by two joints, for a rounder back.
    for (const part of [joints.spine, joints.chest])
      part.rotation.set(
        angle('spine.flex') / 2,
        angle('spine.twist') / 2,
        -angle('spine.side') / 2,
      )
    joints.neck.rotation.x = angle('neck.flex')

    for (const side of SIDES) {
      const s = side === 'L' ? 1 : -1
      for (const name of ['shoulder', 'hip'] as const) {
        const swing = planted && name === 'hip' ? 0 : s
        joints[`${name}.${side}`].rotation.set(
          -angle(`${name}.flex.${side}`),
          angle(`${name}.rotate.${side}`) * swing,
          angle(`${name}.abduct.${side}`) * swing,
          'ZXY',
        )
      }
      joints[`elbow.${side}`].rotation.x = -angle(`elbow.${side}`)
      joints[`wrist.${side}`].rotation.y = angle(`wrist.rotate.${side}`) * s
      joints[`knee.${side}`].rotation.x = angle(`knee.${side}`)
      joints[`ankle.${side}`].rotation.set(-angle(`ankle.${side}`), 0, 0)
    }
    placeOnFloor(this.frame, pose, anchor)
    carry(this.single, this.dumbbells, joints.chest)
  }

  /** Height of the lowest contact point, relative to the floor. */
  lowestContact() {
    return lowestContact(this.frame)
  }

  /** Height and position of a joint, for tests. */
  positionOf(joint: `${SideJoint}.${Side}`) {
    return this.root.worldToLocal(this.joints[joint].getWorldPosition(new Vector3()))
  }

  dispose() {
    this.root.traverse((o) => {
      if (o instanceof Mesh && o.geometry instanceof CapsuleGeometry) o.geometry.dispose()
    })
    for (const material of [
      this.bodyMaterial,
      this.trimMaterial,
      this.weightMaterial,
      ...this.muscles.values(),
    ])
      material.dispose()
  }
}

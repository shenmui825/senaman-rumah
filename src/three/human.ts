import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Group,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  Skeleton,
  SkinnedMesh,
  SRGBColorSpace,
  Vector3,
  type Texture,
} from 'three'
import type { Muscle } from '../data/catalog'
import { carry, lowestContact, placeOnFloor, type Frame } from './placement'
import type { Limb } from './limbs'
import type { Anchor, Holding, Pose, Side } from './pose'

// A realistic man, about 1.77 m tall, who faces +z with his left on +x. The model file is made by
// scripts/human/build.mjs and is posed with the same joint angles as the mannequin.

type Vec = [number, number, number]
/** Byte offset and number of values. */
type Span = [number, number]
type Part = 'body' | 'vest' | 'shorts' | 'shoes' | 'hair' | 'brows' | 'eyes'
type PartData = {
  position: Span
  normal: Span
  joints: Span
  weights: Span
  index: Span
  uv?: Span
  color?: Span
  muscles?: Span
}
type Header = {
  unit: number
  bones: { name: string; parent: number; head: Vec; tail: Vec }[]
  muscles: Muscle[]
  meshes: Record<Part, PartData>
}
export type HumanModel = { header: Header; data: ArrayBuffer }
export type HumanTextures = { eyes?: Texture; brows?: Texture }

export function parseHuman(file: ArrayBuffer): HumanModel {
  const size = new DataView(file).getUint32(0, true)
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, size))) as Header
  return { header, data: file.slice(4 + size) }
}

const rad = MathUtils.degToRad
const DOWN = new Vector3(0, -1, 0)
const X = new Vector3(1, 0, 0)
const Y = new Vector3(0, 1, 0)
const Z = new Vector3(0, 0, 1)
const turnBy = (axis: Vector3, angle: number) => new Quaternion().setFromAxisAngle(axis, angle)

const SIDES = [
  { side: 'L', s: 'l', sign: 1 },
  { side: 'R', s: 'r', sign: -1 },
] as const
const FINGERS = ['index', 'middle', 'ring', 'pinky']
const JOINTS = {
  shoulder: 'upperarm',
  elbow: 'lowerarm',
  wrist: 'hand',
  hip: 'thigh',
  knee: 'calf',
  ankle: 'foot',
}
/** The collarbone takes this share of a lift beyond 25 degrees, as it does in life. */
const SHRUG = 0.22

/** Adds a red glow, as strong as the `glow` attribute says, to a material. */
function glowing(material: MeshStandardMaterial, strength: number) {
  material.customProgramCacheKey = () => `glow-${strength}`
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGlow;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float lit = smoothstep(0.05, 0.75, vGlow) * vGlow * ${strength.toFixed(2)};
        vec3 red = vec3(0.95, 0.09, 0.05);
        diffuseColor.rgb = mix(diffuseColor.rgb, red * (0.5 + 0.35 * dot(diffuseColor.rgb, vec3(0.33))), lit);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += red * lit * 0.22;',
      )
  }
  return material
}

function createMaterials({ eyes, brows }: HumanTextures) {
  const cloth = { roughness: 0.9, side: DoubleSide, envMapIntensity: 0.5 }
  return {
    body: glowing(
      new MeshStandardMaterial({ vertexColors: true, roughness: 0.56, envMapIntensity: 0.6 }),
      1,
    ),
    vest: glowing(new MeshStandardMaterial({ color: '#20252c', ...cloth }), 0.62),
    shorts: glowing(new MeshStandardMaterial({ color: '#15181d', ...cloth }), 0.62),
    shoes: new MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }),
    hair: new MeshStandardMaterial({ color: '#1a1411', roughness: 0.6, side: DoubleSide }),
    brows: new MeshStandardMaterial({
      map: brows ?? null,
      color: '#1a120d',
      transparent: true,
      alphaTest: 0.05,
      roughness: 0.8,
    }),
    eyes: new MeshStandardMaterial({ map: eyes ?? null, roughness: 0.12 }),
    iron: new MeshStandardMaterial({ color: '#22262c', roughness: 0.55, metalness: 0.25 }),
    steel: new MeshStandardMaterial({ color: '#9aa3ad', roughness: 0.3, metalness: 0.9 }),
  }
}

export class Human {
  /** Add this to the scene. */
  readonly root = new Group()
  private body = new Group()
  private bones: Record<string, Bone> = {}
  /** Turns each bone from how it lies in the model to the zero pose: limbs hanging, palms in. */
  private zero: Record<string, Quaternion> = {}
  private parents: Record<string, string | undefined> = {}
  private heads: Record<string, Vector3> = {}
  private glows: { attribute: BufferAttribute; areas: Uint8Array }[] = []
  private geometries: BufferGeometry[] = []
  private dumbbells: Group[] = []
  private single: Group
  /** Points that may touch the floor, as empty markers on the bones. */
  private contacts: Object3D[] = []
  private muscles: Muscle[]
  private materials: ReturnType<typeof createMaterials>
  private skeleton: Skeleton
  private soleHeight = 0
  private frame: Frame
  private holding: Holding = 2

  constructor({ header, data }: HumanModel, textures: HumanTextures = {}) {
    this.muscles = header.muscles
    this.materials = createMaterials(textures)
    this.skeleton = this.buildBones(header.bones)
    for (const [name, part] of Object.entries(header.meshes) as [Part, PartData][])
      this.addPart(name, part, data, header.unit)
    this.addContacts()
    for (const { s, sign } of SIDES) this.addDumbbell(s, sign)
    this.single = this.buildDumbbell()
    this.body.add(this.single)
    this.frame = {
      root: this.root,
      body: this.body,
      contacts: this.contacts,
      legs: { L: this.leg('l', 1), R: this.leg('r', -1) },
      arms: {
        L: this.chain('l', ['upperarm', 'lowerarm', 'hand']),
        R: this.chain('r', ['upperarm', 'lowerarm', 'hand']),
      },
    }
    this.setDumbbells(2)
    // The eyebrows are a transparent card, so they need their texture.
    this.materials.brows.visible = !!textures.brows
    this.setPose({})
  }

  private buildBones(bones: Header['bones']) {
    const list = bones.map(({ name, parent, head, tail }) => {
      const bone = new Bone()
      this.bones[name] = bone
      this.heads[name] = new Vector3(...head)
      this.parents[name] = bones[parent]?.name
      bone.position.copy(this.heads[name])
      if (parent >= 0) {
        bone.position.sub(this.heads[bones[parent].name])
        this.bones[bones[parent].name].add(bone)
      } else this.body.add(bone)
      const along = new Vector3(...tail).sub(this.heads[name]).normalize()
      this.zero[name] = /^(upperarm|lowerarm|hand|thigh|calf)/.test(name)
        ? new Quaternion().setFromUnitVectors(along, DOWN)
        : new Quaternion()
      return bone
    })
    for (const { s } of SIDES) {
      // The knuckles should run front to back. The arm shares the twist, so the wrist does not wring.
      const knuckles = this.heads[`index_01_${s}`]
        .clone()
        .sub(this.heads[`pinky_01_${s}`])
        .applyQuaternion(this.zero[`hand_${s}`])
      const twist = -Math.atan2(knuckles.x, knuckles.z)
      for (const [bone, share] of [['hand', 1], ['lowerarm', 0.6], ['upperarm', 0.2]] as const)
        this.zero[`${bone}_${s}`].premultiply(turnBy(Y, twist * share))
      for (const finger of ['thumb', ...FINGERS])
        for (const n of [1, 2, 3]) this.zero[`${finger}_0${n}_${s}`] = this.zero[`hand_${s}`]
    }
    this.root.add(this.body)
    const inverses = bones.map(({ name }) =>
      new Matrix4().makeTranslation(this.heads[name]).invert(),
    )
    return new Skeleton(list, inverses)
  }

  private addPart(name: Part, part: PartData, data: ArrayBuffer, unit: number) {
    const geometry = new BufferGeometry()
    const points = Float32Array.from(new Int16Array(data, ...part.position), (v) => v * unit)
    const normals = Float32Array.from(new Int8Array(data, ...part.normal), (v) => v / 127)
    geometry.setAttribute('position', new BufferAttribute(points, 3))
    geometry.setAttribute('normal', new BufferAttribute(normals, 3))
    geometry.setAttribute('skinIndex', new BufferAttribute(new Uint8Array(data, ...part.joints), 4))
    geometry.setAttribute(
      'skinWeight',
      new BufferAttribute(new Uint8Array(data, ...part.weights), 4, true),
    )
    geometry.setIndex(new BufferAttribute(new Uint16Array(data, ...part.index), 1))
    if (part.uv) geometry.setAttribute('uv', new BufferAttribute(new Float32Array(data, ...part.uv), 2))
    if (part.color) {
      const bytes = new Uint8Array(data, ...part.color)
      const colors = new Float32Array(bytes.length)
      const color = new Color()
      for (let i = 0; i < bytes.length; i += 3)
        color
          .setRGB(bytes[i] / 255, bytes[i + 1] / 255, bytes[i + 2] / 255, SRGBColorSpace)
          .toArray(colors, i)
      geometry.setAttribute('color', new BufferAttribute(colors, 3))
    }
    if (part.muscles) {
      const attribute = new BufferAttribute(new Float32Array(points.length / 3), 1)
      geometry.setAttribute('glow', attribute)
      this.glows.push({ attribute, areas: new Uint8Array(data, ...part.muscles) })
    }
    if (name === 'shoes') {
      geometry.computeBoundingBox()
      this.soleHeight = geometry.boundingBox!.min.y
    }
    this.geometries.push(geometry)

    const mesh = new SkinnedMesh(geometry, this.materials[name])
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.frustumCulled = false // its bounds do not follow the pose
    mesh.bind(this.skeleton, new Matrix4())
    this.body.add(mesh)
  }

  private addContacts() {
    const mark = (bone: string, x: number, y: number, z: number) => {
      const marker = new Object3D()
      marker.position.set(x, y, z)
      this.bones[bone].add(marker)
      this.contacts.push(marker)
    }
    mark('pelvis', 0, 0, 0.12)
    mark('pelvis', 0, -0.03, -0.14)
    mark('pelvis', 0, -0.12, -0.07)
    mark('head', 0, 0.1, 0.13)
    mark('head', 0, 0.1, -0.1)
    mark('spine_03', 0, 0.05, 0.15)
    mark('spine_03', 0, 0.05, -0.12)
    for (const { s, sign } of SIDES) {
      const sole = this.soleHeight - this.heads[`foot_${s}`].y
      const ball = this.heads[`ball_${s}`]
      mark(`ball_${s}`, 0, this.soleHeight - ball.y, 0.17 - ball.z + this.heads[`foot_${s}`].z)
      mark(`foot_${s}`, 0, sole, -0.04)
      mark(`foot_${s}`, 0.045 * sign, sole + 0.03, 0.06)
      mark(`calf_${s}`, 0, 0, 0.06)
      mark(`lowerarm_${s}`, 0, 0, 0)
      const { x, y, z } = this.heads[`middle_01_${s}`].clone().sub(this.heads[`hand_${s}`])
      mark(`hand_${s}`, x, y, z)
    }
  }

  private chain(s: string, names: [string, string, string]) {
    return names.map((name) => ({
      object: this.bones[`${name}_${s}`],
      zero: this.zero[`${name}_${s}`],
    })) as unknown as Limb
  }

  private leg(s: string, sign: 1 | -1) {
    const [hip, knee, ankle, toe] = ['thigh', 'calf', 'foot', 'ball'].map((b) => this.bones[`${b}_${s}`])
    const height = (bone: string) => this.heads[`${bone}_${s}`].y - this.soleHeight
    const limb = this.chain(s, ['thigh', 'calf', 'foot'])
    return { sign, hip, knee, ankle, limb, toe, ankleHeight: height('foot'), toeHeight: height('ball') }
  }

  private buildDumbbell() {
    const { iron, steel } = this.materials
    const dumbbell = new Group()
    const add = (top: number, bottom: number, height: number, sides: number, y: number) => {
      const geometry = new CylinderGeometry(top, bottom, height, sides)
      const mesh = new Mesh(geometry, sides === 6 ? iron : steel)
      mesh.position.y = y
      mesh.castShadow = true
      this.geometries.push(geometry)
      dumbbell.add(mesh)
    }
    add(0.0145, 0.0145, 0.16, 20, 0)
    for (const end of [0.098, -0.098]) {
      add(0.05, 0.05, 0.062, 6, end)
      add(0.041, 0.05, 0.009, 6, end + 0.0355)
      add(0.05, 0.041, 0.009, 6, end - 0.0355)
    }
    return dumbbell
  }

  private addDumbbell(s: string, sign: number) {
    const dumbbell = this.buildDumbbell()
    dumbbell.position.set(-0.027 * sign, -0.098, 0.006)
    dumbbell.rotation.x = Math.PI / 2
    const hold = new Group()
    hold.quaternion.copy(this.zero[`hand_${s}`]).invert()
    hold.add(dumbbell)
    this.bones[`hand_${s}`].add(hold)
    this.dumbbells.push(dumbbell)
  }

  /** Takes effect with the next pose. */
  setDumbbells(count: Holding) {
    this.holding = count
    this.single.visible = count === 1
    SIDES.forEach(({ side }, i) => {
      this.dumbbells[i].visible = count === 2 || count === side
    })
  }

  /** Primary muscles in full colour, secondary ones fainter. */
  highlight(primary: readonly Muscle[], secondary: readonly Muscle[]) {
    const amounts = this.muscles.map((m) =>
      primary.includes(m) ? 1 : secondary.includes(m) ? 0.42 : 0,
    )
    const most = Math.max(...amounts)
    for (const { attribute, areas } of this.glows) {
      for (let i = 0; i < attribute.count; i++) {
        let glow = 0
        for (let k = 0; k < amounts.length; k++)
          if (amounts[k]) glow += (amounts[k] * areas[i * amounts.length + k]) / 255
        attribute.setX(i, Math.min(glow, most))
      }
      attribute.needsUpdate = true
    }
  }

  /** Sets a bone's rotation away from the zero pose, relative to its parent. */
  private turn(name: string, rotation: Quaternion) {
    const bone = this.bones[name]
    const parent = this.parents[name]
    bone.quaternion.identity()
    if (parent) bone.quaternion.copy(this.zero[parent]).invert()
    bone.quaternion.multiply(rotation).multiply(this.zero[name])
  }

  setPose(pose: Pose, anchor?: Anchor) {
    const angle = (key: string) => rad(pose[key] ?? 0)
    const euler = new Euler()
    const rotation = (x: number, y: number, z: number, order: 'XYZ' | 'ZXY' = 'XYZ') =>
      new Quaternion().setFromEuler(euler.set(x, y, z, order))

    this.body.rotation.set(angle('root.pitch'), 0, -angle('root.roll'))
    // The bend is shared by the joints, for a rounder back.
    for (const bone of ['spine_01', 'spine_02', 'spine_03'])
      this.turn(
        bone,
        rotation(angle('spine.flex') / 3, angle('spine.twist') / 3, -angle('spine.side') / 3),
      )
    for (const bone of ['neck_01', 'head']) this.turn(bone, turnBy(X, angle('neck.flex') / 2))

    for (const { side, s, sign } of SIDES) {
      const swing = anchor === 'feet' ? 0 : sign // placeOnFloor spreads planted legs
      const lift = angle(`shoulder.abduct.${side}`)
      const shrug = Math.max(0, lift - rad(25)) * SHRUG
      this.turn(`clavicle_${s}`, turnBy(Z, shrug * sign))
      this.turn(
        `upperarm_${s}`,
        rotation(
          -angle(`shoulder.flex.${side}`),
          angle(`shoulder.rotate.${side}`) * sign,
          (lift - shrug) * sign,
          'ZXY',
        ),
      )
      const twist = angle(`wrist.rotate.${side}`) * sign
      this.turn(
        `lowerarm_${s}`,
        turnBy(X, -angle(`elbow.${side}`)).multiply(turnBy(Y, twist * 0.6)),
      )
      this.turn(`hand_${s}`, turnBy(Y, twist * 0.4))
      this.turn(
        `thigh_${s}`,
        rotation(
          -angle(`hip.flex.${side}`),
          angle(`hip.rotate.${side}`) * swing,
          angle(`hip.abduct.${side}`) * swing,
          'ZXY',
        ),
      )
      this.turn(`calf_${s}`, turnBy(X, angle(`knee.${side}`)))
      this.turn(`foot_${s}`, turnBy(X, -angle(`ankle.${side}`)))
      this.turn(`ball_${s}`, new Quaternion())
      this.curlFingers(s, sign, 1 - (pose[`hand.flat.${side}`] ?? 0))
    }
    placeOnFloor(this.frame, pose, anchor)
    carry(this.single, this.dumbbells, this.bones.spine_03)
  }

  /** Closes the hand round what it holds; `amount` 0 leaves it flat. */
  private curlFingers(s: string, sign: number, amount: number) {
    // How firmly: 0 relaxed, 1 round the end of a dumbbell, 2 round its bar.
    const { holding } = this
    const grip = typeof holding === 'number' ? holding : holding === (sign > 0 ? 'L' : 'R') ? 2 : 0
    const curl = [[16, 22, 14], [30, 40, 25], [62, 78, 45]][grip]
    curl.forEach((degrees, i) => {
      for (const finger of FINGERS)
        this.turn(`${finger}_0${i + 1}_${s}`, turnBy(Z, -rad(degrees) * sign * amount))
    })
    const thumb = grip / 2
    this.turn(
      `thumb_01_${s}`,
      turnBy(Y, -0.9 * thumb * sign).multiply(turnBy(Z, 0.1 * thumb * sign)),
    )
    for (const n of [2, 3]) this.turn(`thumb_0${n}_${s}`, turnBy(Z, -0.5 * thumb * sign))
  }

  /** Height of the lowest contact point, relative to the floor. */
  lowestContact() {
    return lowestContact(this.frame)
  }

  /** Height and position of a joint, for tests. */
  positionOf(joint: `${keyof typeof JOINTS}.${Side}`) {
    const [name, side] = joint.split('.') as [keyof typeof JOINTS, Side]
    const bone = this.bones[`${JOINTS[name]}_${side.toLowerCase()}`]
    return this.root.worldToLocal(bone.getWorldPosition(new Vector3()))
  }

  dispose() {
    for (const geometry of this.geometries) geometry.dispose()
    for (const material of Object.values(this.materials)) material.dispose()
    this.skeleton.dispose()
  }
}

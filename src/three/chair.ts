import { BoxGeometry, Group, Mesh, type Material } from 'three'

/** Height of the seat in metres; a hand resting on it has its wrist 0.045 above. */
export const SEAT_HEIGHT = 0.48

const box = new BoxGeometry(1, 1, 1)

/** A plain chair facing the figure, standing on the floor with its seat centred on the group. */
export function createChair(wood: Material, frame: Material) {
  const chair = new Group()
  const add = (material: Material, size: [number, number, number], at: [number, number, number]) => {
    const mesh = new Mesh(box, material)
    mesh.scale.set(...size)
    mesh.position.set(...at)
    mesh.castShadow = mesh.receiveShadow = true
    chair.add(mesh)
  }
  add(wood, [0.4, 0.03, 0.4], [0, SEAT_HEIGHT - 0.015, 0])
  for (const x of [-0.18, 0.18]) {
    add(frame, [0.03, SEAT_HEIGHT - 0.03, 0.03], [x, (SEAT_HEIGHT - 0.03) / 2, -0.18])
    add(frame, [0.03, 0.9, 0.03], [x, 0.45, 0.18])
  }
  for (const y of [0.64, 0.76, 0.87]) add(wood, [0.36, 0.07, 0.018], [0, y, 0.18])
  return chair
}

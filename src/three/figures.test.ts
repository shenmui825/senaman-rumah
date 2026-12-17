import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import animations from '../data/animations.json'
import { getAnimation } from '../data/animations'
import { Human, parseHuman } from './human'
import { Mannequin } from './mannequin'
import { samplePose } from './pose'

const file = readFileSync(new URL('../assets/human/human.bin', import.meta.url))
const figures = [
  ['mannequin', new Mannequin({ body: '#888', trim: '#222', weight: '#111', muscle: '#f00' })],
  ['human', new Human(parseHuman(new Uint8Array(file).buffer))],
] as const
const show = (figure: Human | Mannequin, key: string, reps: number) => {
  const { pose, anchor } = samplePose(getAnimation(key), reps)
  figure.setPose(pose, anchor)
}

describe('samplePose', () => {
  it('mirrors every other rep only when alternating', () => {
    const lunge = getAnimation('backward-lunge')
    expect(samplePose(lunge, 0.5).pose['knee.L']).toBe(85)
    expect(samplePose(lunge, 1.5).pose['knee.R']).toBe(85)
    expect(samplePose(lunge, 1.5).anchor).toBe('R')
    expect(samplePose(getAnimation('bicep-curl'), 1.45).pose['elbow.L']).toBe(138)
    const plank = getAnimation('side-plank')
    expect(samplePose(plank, 1).pose['elbow.L']).toBe(90)
    expect(samplePose(plank, 1, true).pose['elbow.R']).toBe(90)
  })
})

describe.each(figures)('%s', (_, figure) => {
  describe.each(Object.keys(animations))('%s', (key) => {
    it('stays on the floor and moves without jumps', () => {
      let before = samplePose(getAnimation(key), 0).pose
      for (let i = 0; i <= 200; i++) {
        show(figure, key, i / 100)
        expect(figure.lowestContact(), `at ${i}%`).toBeGreaterThan(-0.015)
        expect(figure.lowestContact(), `at ${i}%`).toBeLessThan(0.005)
        const { pose } = samplePose(getAnimation(key), i / 100)
        for (const k of Object.keys(pose))
          expect(Math.abs(pose[k] - (before[k] ?? 0)), `${k} at ${i}%`).toBeLessThan(10)
        before = pose
      }
    })
  })

  describe('feet', () => {
    it.each(['bent-over-row', 'reverse-fly', 'romanian-deadlift', 'tricep-kickback', 'single-arm-row'])(
      'stay put through a %s',
      (key) => {
        show(figure, key, 0)
        const start = figure.positionOf('ankle.L')
        const hand = figure.positionOf('wrist.L')
        for (let i = 0; i <= 50; i++) {
          show(figure, key, i / 50)
          expect(figure.positionOf('ankle.L').distanceTo(start), `foot at ${i}`).toBeLessThan(0.002)
          if (key === 'single-arm-row')
            expect(figure.positionOf('wrist.L').distanceTo(hand), `hand at ${i}`).toBeLessThan(0.002)
        }
      },
    )

    it('keeps one leg straight and one foot planted in a side lunge', () => {
      show(figure, 'side-lunge', 0)
      const start = figure.positionOf('ankle.R')
      show(figure, 'side-lunge', 0.5)
      expect(figure.positionOf('ankle.R').distanceTo(start)).toBeLessThan(0.002)
      const [hip, knee, ankle] = (['hip.L', 'knee.L', 'ankle.L'] as const).map((j) =>
        figure.positionOf(j),
      )
      expect(knee.clone().sub(hip).angleTo(ankle.sub(knee))).toBeGreaterThan(1.2)
      expect(hip.x).toBeGreaterThan(0.5)
    })

    it.each(['squat', 'goblet-squat'])('stay put through a %s, thighs level at the bottom', (key) => {
      show(figure, key, 0)
      const start = [figure.positionOf('ankle.L'), figure.positionOf('ankle.R')]
      for (let i = 0; i <= 50; i++) {
        show(figure, key, i / 50)
        expect(figure.positionOf('ankle.L').distanceTo(start[0]), `left at ${i}`).toBeLessThan(0.002)
        expect(figure.positionOf('ankle.R').distanceTo(start[1]), `right at ${i}`).toBeLessThan(0.002)
      }
      show(figure, key, 0.45)
      const [hip, knee] = [figure.positionOf('hip.L'), figure.positionOf('knee.L')]
      expect(Math.abs(hip.y - knee.y)).toBeLessThan(0.08)
      expect(knee.x).toBeGreaterThan(hip.x) // over the toes, not caving in
    })

    it('rise onto the toes in a calf raise', () => {
      show(figure, 'calf-raise', 0)
      const low = figure.positionOf('ankle.L').y
      show(figure, 'calf-raise', 0.45)
      expect(figure.positionOf('ankle.L').y - low).toBeGreaterThan(0.05)
    })
  })

  describe('floor exercises', () => {
    const ankles = ['ankle.L', 'ankle.R'] as const
    const wrists = ['wrist.L', 'wrist.R'] as const
    it.each([
      ['push-up', wrists],
      ['wide-push-up', wrists],
      ['close-grip-push-up', wrists],
      ['pike-push-up', wrists],
      ['plank', wrists],
      ['glute-bridge', [...wrists, ...ankles]],
      ['floor-press', ankles],
      ['floor-fly', ankles],
      ['squeeze-press', ankles],
      ['weighted-crunch', ankles],
      ['russian-twist', ankles],
    ] as const)('%s keeps its hands or feet in place', (key, joints) => {
      show(figure, key, 0)
      const start = joints.map((j) => figure.positionOf(j))
      for (let i = 0; i <= 50; i++) {
        show(figure, key, i / 50)
        joints.forEach((j, n) =>
          expect(figure.positionOf(j).distanceTo(start[n]), `${j} at ${i}`).toBeLessThan(0.02),
        )
      }
    })

    it.each(['push-up', 'plank'])('%s keeps the body straight', (key) => {
      for (const at of [0, 0.45]) {
        show(figure, key, at)
        const [shoulder, hip, ankle] = (['shoulder.L', 'hip.L', 'ankle.L'] as const).map((j) =>
          figure.positionOf(j).setX(0),
        )
        const bend = shoulder.sub(hip).angleTo(hip.clone().sub(ankle))
        expect(bend).toBeLessThan(0.1)
      }
    })

    it.each([
      ['plank', 0],
      ['side-plank', 0],
      ['floor-press', 0.45],
      ['plank-up-down', 0.48],
    ])('%s has the elbow on the floor', (key, at) => {
      show(figure, key, at)
      expect(figure.positionOf('elbow.L').y).toBeGreaterThan(0.01)
      expect(figure.positionOf('elbow.L').y).toBeLessThan(0.1)
    })
  })

  describe('backward lunge', () => {
    it('plants the front foot, with the back knee just above the floor', () => {
      show(figure, 'backward-lunge', 0)
      const start = figure.positionOf('ankle.L')
      show(figure, 'backward-lunge', 0.5)
      expect(figure.positionOf('ankle.L').distanceTo(start)).toBeLessThan(0.001)
      const knee = figure.positionOf('knee.R')
      expect(knee.y).toBeGreaterThan(0.05)
      expect(knee.y).toBeLessThan(0.13)
      expect(figure.positionOf('ankle.R').z).toBeLessThan(-0.7)
      expect(figure.positionOf('knee.L').z).toBeLessThan(0.1) // not far past the toes
    })
  })
})

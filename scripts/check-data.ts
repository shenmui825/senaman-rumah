// Validates exercises.json and animations.json in src/data. Runs as part of `npm run build`.
import { existsSync, readFileSync } from 'node:fs'
import { EQUIPMENT, FOCUS, MUSCLES } from '../src/data/catalog.ts'
import type { Exercise } from '../src/data/exercises.ts'
import { isChannel, type Animation } from '../src/three/pose.ts'

const read = (name: string) =>
  JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'))
const exercises = read('exercises') as Exercise[]
const animations = read('animations') as Record<string, Animation>
const errors: string[] = []
const seen = new Set<string>()

for (const [index, e] of exercises.entries()) {
  const fail = (message: string) => errors.push(`${e.id ?? `#${index + 1}`}: ${message}`)
  const known = (field: string, values: string[] | undefined, allowed: object) => {
    if (!Array.isArray(values)) return fail(`"${field}" must be a list`)
    for (const v of values) if (!Object.hasOwn(allowed, v)) fail(`unknown ${field} "${v}"`)
  }

  if (!/^[a-z0-9-]+$/.test(e.id ?? '')) fail('"id" must be lowercase words joined by "-"')
  if (seen.has(e.id)) fail('duplicate id')
  seen.add(e.id)
  if (!e.name) fail('missing "name"')
  known('equipment', [e.equipment], EQUIPMENT)
  known('focus', e.focus, FOCUS)
  known('primary', e.primary, MUSCLES)
  known('secondary', e.secondary, MUSCLES)
  if (!e.focus?.length) fail('needs at least one focus')
  if (!e.primary?.length) fail('needs at least one primary muscle')
  if (e.secondary?.some((m) => e.primary?.includes(m))) fail('muscle is both primary and secondary')
  if ((e.reps === undefined) === (e.seconds === undefined)) fail('needs either "reps" or "seconds"')
  const amount = e.reps ?? e.seconds
  if (amount !== undefined && !(Number.isInteger(amount) && amount > 0))
    fail('"reps"/"seconds" must be a positive whole number')
  if (e.perSide && (amount ?? 0) % 2) fail('"perSide" needs an even total')
  if (e.switchSides && !e.perSide) fail('"switchSides" only works with "perSide"')
  if (!(e.met > 0)) fail('"met" must be a positive number')
  if (!e.preparation?.length) fail('missing "preparation"')
  if (!e.tips?.length) fail('missing "tips"')
  if (e.animation === undefined) fail('missing "animation" (use null if there is none)')
  if (e.media && e.media.type !== '3d' && !existsSync(new URL(`../public/${e.media.src}`, import.meta.url)))
    fail(`no file public/${e.media.src}`)
  if (e.animation && !animations[e.animation]) fail(`no animation "${e.animation}" in animations.json`)
}

for (const equipment of Object.keys(EQUIPMENT))
  for (const focus of Object.keys(FOCUS)) {
    const count = exercises.filter(
      (e) => e.equipment === equipment && (e.focus as string[])?.includes(focus),
    ).length
    if (count < 2) errors.push(`${equipment} + ${focus}: only ${count} exercise(s), needs 2`)
  }

for (const [key, a] of Object.entries(animations)) {
  const fail = (message: string) => errors.push(`animation ${key}: ${message}`)
  if (!['front', 'side', 'back'].includes(a.view)) fail('"view" must be front, side or back')
  if (a.anchor && !['L', 'R', 'feet', 'toes', 'shoulders'].includes(a.anchor)) fail(`unknown anchor "${a.anchor}"`)
  const times = a.keyframes.map((k) => k.at)
  if (times[0] !== 0 || times.at(-1) !== 1) fail('keyframes must run from 0 to 1')
  if (times.some((t, i) => i && t <= times[i - 1])) fail('keyframes must be in order')
  for (const pose of [a.base, ...a.keyframes.map((k) => k.pose)])
    for (const channel of Object.keys(pose))
      if (!isChannel(channel)) fail(`unknown joint "${channel}"`)
}

const bodyMap = read('body-map') as Record<'front' | 'back', { muscles: Record<string, string> }>
for (const muscle of Object.keys(MUSCLES))
  if (!bodyMap.front.muscles[muscle] && !bodyMap.back.muscles[muscle])
    errors.push(`body-map: no shape for "${muscle}"`)

if (errors.length) {
  console.error(`src/data has ${errors.length} problem(s):\n  ${errors.join('\n  ')}`)
  process.exit(1)
}
console.log(`Data OK: ${exercises.length} exercises, ${Object.keys(animations).length} animations`)

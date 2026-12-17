// Validates src/data/exercises.json. Runs as part of `npm run build`.
import { readFileSync } from 'node:fs'
import { EQUIPMENT, FOCUS, MUSCLES } from '../src/data/catalog.ts'
import type { Exercise } from '../src/data/exercises.ts'

const file = new URL('../src/data/exercises.json', import.meta.url)
const exercises = JSON.parse(readFileSync(file, 'utf8')) as Exercise[]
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
}

for (const equipment of Object.keys(EQUIPMENT))
  for (const focus of Object.keys(FOCUS)) {
    const count = exercises.filter(
      (e) => e.equipment === equipment && (e.focus as string[])?.includes(focus),
    ).length
    if (count < 2) errors.push(`${equipment} + ${focus}: only ${count} exercise(s), needs 2`)
  }

if (errors.length) {
  console.error(`exercises.json has ${errors.length} problem(s):\n  ${errors.join('\n  ')}`)
  process.exit(1)
}
console.log(`exercises.json: ${exercises.length} exercises OK`)

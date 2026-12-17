import { describe, expect, it } from 'vitest'
import { makeBackup, parseBackup } from './backup'

const current = { 'a:weight': { state: { entries: [], goal: 0 }, version: 2 } }
const file = (state: object, version = 2, key = 'a:weight') =>
  JSON.stringify(makeBackup({ [key]: { state: { ...state }, version } }, '2026-12-17'))

describe('parseBackup', () => {
  it('reads back what was saved, also from an older version', () => {
    const entries = [{ date: '2026-12-17', kg: 70 }]
    expect(parseBackup(file({ entries }), current)?.data['a:weight'].state).toEqual({ entries })
    expect(parseBackup(file({ entries }, 1), current)?.date).toBe('2026-12-17')
  })

  it('refuses anything else', () => {
    const bad = [
      'hello', 'null', '[]', '{}', '{"app":"senaman-rumah","date":"x","data":{}}',
      file({ entries: {} }), // wrong kind
      file({ goal: null }),
      file({}, 3), // from a newer version
      file({}, 2, 'b:other'),
    ]
    for (const text of bad) expect(parseBackup(text, current)).toBeUndefined()
  })
})

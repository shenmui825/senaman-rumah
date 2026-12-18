import { describe, expect, it } from 'vitest'
import { EXERCISES } from '../data/exercises'
import voice from '../data/voice-shahrul.json'
import { leadIn, says } from './coach'
import { hasClips } from './recorded'
import { LEVEL_SETTINGS, LEVELS, scaleAmount, speakAmount } from './session'

describe('recorded voice', () => {
  it('has a clip for everything the coach can say', () => {
    const missing: string[] = []
    const check = (parts: string[]) => {
      if (!hasClips(parts)) missing.push(...parts.filter((p) => !(p in voice.clips)))
    }
    check(says('Tukar sisi').parts)
    for (const e of EXERCISES) {
      for (const tip of e.tips) check(says('Mula', tip).parts)
      for (const level of LEVELS) {
        const amount = speakAmount(scaleAmount(e, LEVEL_SETTINGS[level].scale))
        for (const lead of ['Bersedia', 'Rehat. Seterusnya']) check(leadIn(lead, e.name, amount).parts)
      }
    }
    // A new exercise, tip or amount needs recording: run scripts/voice-lines.mjs (see CLAUDE.md).
    expect([...new Set(missing)]).toEqual([])
  })

  it('points every clip at a file, inside it', () => {
    for (const [file, start, length] of Object.values(voice.clips)) {
      expect(voice.files[file]).toBeDefined()
      expect(start).toBeGreaterThanOrEqual(0)
      expect(length).toBeGreaterThan(0.2)
    }
  })
})

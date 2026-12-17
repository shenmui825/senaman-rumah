import { describe, expect, it } from 'vitest'
import { chooseVoice, pitchFor } from './speech'

const voice = (name: string, lang: string, localService = false) => ({ name, lang, localService })
const gadis = voice('Microsoft Gadis Online (Natural) - Indonesian (Indonesia)', 'id-ID')
const ardi = voice('Microsoft Ardi Online (Natural) - Indonesian (Indonesia)', 'id-ID')
const yasmin = voice('Microsoft Yasmin Online (Natural) - Malay (Malaysia)', 'ms-MY')
const osman = voice('Microsoft Osman Online (Natural) - Malay (Malaysia)', 'ms-MY')
const david = voice('Microsoft David', 'en-US', true)

describe('chooseVoice', () => {
  it('takes the Malay man first, then any Malay voice, then the Indonesian man', () => {
    expect(chooseVoice([david, gadis, ardi, yasmin, osman], true)).toBe(osman)
    expect(chooseVoice([david, gadis, ardi, yasmin], true)).toBe(yasmin)
    expect(chooseVoice([david, gadis, ardi], true)).toBe(ardi)
    expect(chooseVoice([david], true)).toBeUndefined()
  })

  it('uses only voices on the device when offline', () => {
    const phone = voice('Malay Malaysia', 'ms_MY', true)
    expect(chooseVoice([osman, phone], false)).toBe(phone)
    expect(chooseVoice([osman], false)).toBeUndefined()
  })
})

it('lowers only voices that are not a man\'s', () => {
  expect(pitchFor(osman, 'deep')).toBe(1)
  expect(pitchFor(yasmin, 'deep')).toBeLessThan(0.7)
  expect(pitchFor(yasmin, 'normal')).toBe(1)
  expect(pitchFor(undefined, 'deep')).toBe(1)
})

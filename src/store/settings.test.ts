import { describe, expect, it } from 'vitest'
import { mergeSettings } from './settings'

describe('settings', () => {
  it('drops focus ids that do not exist instead of breaking the app', () => {
    const defaults = { focus: [], voice: true }
    expect(mergeSettings({ focus: ['arms', 'abs', 'shoulder'] }, defaults).focus).toEqual(['shoulder', 'abs'])
    expect(mergeSettings({ focus: 'arm' }, defaults).focus).toEqual([])
    expect(mergeSettings({ voice: false }, defaults)).toEqual({ focus: [], voice: false })
  })
})

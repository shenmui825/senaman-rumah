import type { Cue } from './player'

// Short tones made with Web Audio: no files, works offline, and needs no voice on the device.

/** Frequency in Hz, start and length in seconds, loudness from 0 to 1. */
type Note = [frequency: number, start: number, length: number, loudness: number]

const TUNES: Record<Cue, Note[]> = {
  count: [[880, 0, 0.12, 0.5]],
  go: [[1320, 0, 0.45, 0.6]],
  rep: [[1040, 0, 0.06, 0.28]],
  switch: [[990, 0, 0.16, 0.5], [740, 0.18, 0.16, 0.5], [990, 0.36, 0.22, 0.5]],
  set: [[784, 0, 0.14, 0.5], [1175, 0.15, 0.32, 0.5]],
  finish: [[784, 0, 0.15, 0.5], [988, 0.16, 0.15, 0.5], [1175, 0.32, 0.15, 0.5], [1568, 0.48, 0.55, 0.5]],
}

/** A sound held up for longer than this would come too late to mean anything. */
const LATE_MS = 300

let context: AudioContext | undefined

/** The shared audio context, once it exists (it is made on the first tap). */
export const audioContext = () => context

/** Browsers keep sound off until a tap, so this runs on every tap. */
async function unlock() {
  if (typeof AudioContext === 'undefined') return undefined
  context ??= new AudioContext()
  if (context.state !== 'running') await context.resume().catch(() => {})
  return context
}
if (typeof window !== 'undefined') window.addEventListener('click', () => void unlock(), true)

export async function playCue(cue: Cue) {
  const asked = performance.now()
  const context = await unlock()
  if (context?.state !== 'running' || performance.now() - asked > LATE_MS) return
  for (const [frequency, start, length, loudness] of TUNES[cue]) {
    const at = context.currentTime + start
    const tone = context.createOscillator()
    const volume = context.createGain()
    tone.type = 'triangle' // carries better than a sine on small speakers
    tone.frequency.value = frequency
    // Fades in and out, as a sudden start or stop clicks.
    volume.gain.setValueAtTime(0, at)
    volume.gain.linearRampToValueAtTime(loudness, at + 0.008)
    volume.gain.exponentialRampToValueAtTime(0.001, at + length)
    tone.connect(volume).connect(context.destination)
    tone.start(at)
    tone.stop(at + length)
  }
}

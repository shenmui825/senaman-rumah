import voice from '../data/voice-shahrul.json'
import { audioContext } from './sound'

// The coach's recorded voice, made the same way as the treadmill app's: each MP3 holds many lines, and
// `clips` says where each one is: [file, start, length] in seconds, keyed by the text the app says.
// Lines are joined from these clips; anything without a clip falls back to the device's voice.

type Clip = [file: number, start: number, length: number]
const clips = voice.clips as unknown as Record<string, Clip>

export const VOICE_NAME = voice.name
export const VOICE_CREDIT = voice.credit

/** Pause between joined clips, in seconds. */
const GAP = 0.12
/** Decoding at a low rate keeps the voice in about a third of the memory, still clear for speech. */
const DECODE_RATE = 22050

export const hasClips = (parts: string[]) => parts.length > 0 && parts.every((p) => p in clips)

let buffers: AudioBuffer[] | undefined
let loading: Promise<boolean> | undefined

/** Fetches and decodes the recordings once. Resolves false if they cannot be had (offline, first visit). */
export function loadVoice() {
  if (typeof OfflineAudioContext === 'undefined') return Promise.resolve(false)
  loading ??= Promise.all(
    voice.files.map(async (file) => {
      const response = await fetch(import.meta.env.BASE_URL + file)
      if (!response.ok) throw new Error(`${file}: ${response.status}`)
      const data = await response.arrayBuffer()
      return new OfflineAudioContext(1, 1, DECODE_RATE).decodeAudioData(data)
    }),
  ).then(
    (decoded) => {
      buffers = decoded
      return true
    },
    () => {
      loading = undefined // try again next time
      return false
    },
  )
  return loading
}

let playing: AudioBufferSourceNode[] = []

export function stopRecorded() {
  for (const source of playing) source.stop()
  playing = []
}

/** Plays the clips one after another. False, and silent, if that cannot be done right now. */
export function playRecorded(parts: string[]) {
  const context = audioContext()
  if (!buffers || !context || context.state !== 'running' || !hasClips(parts)) return false
  stopRecorded()
  let at = context.currentTime + 0.05
  for (const part of parts) {
    const [file, start, length] = clips[part]
    const source = context.createBufferSource()
    source.buffer = buffers[file]
    source.connect(context.destination)
    source.start(at, start, length)
    playing.push(source)
    at += length + GAP
  }
  return true
}

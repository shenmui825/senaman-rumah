// Web Speech wrapper. Does nothing where speech is unsupported.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined

// Some browsers only load the voice list after it is first asked for.
synth?.getVoices()

type Voice = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>

/** Browsers do not say whether a voice is a man's, so these are known by name (Microsoft's). */
const MALE = /\b(osman|rizwan|ardi|andika)\b/i

/**
 * Malay if there is one, else Indonesian, which reads Malay text intelligibly; a man's voice
 * first in either. Voices that need the internet are left out when offline.
 */
export function chooseVoice<V extends Voice>(voices: V[], online: boolean): V | undefined {
  const usable = voices.filter((v) => online || v.localService)
  for (const lang of ['ms', 'id']) {
    const matching = usable.filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === lang)
    const voice = matching.find((v) => MALE.test(v.name)) ?? matching[0]
    if (voice) return voice
  }
  return undefined
}

/** How far to lower a voice. Chrome's, measured: 205 Hz as it is, about 130 deep, 116 deeper. */
const PITCH = { normal: 1, deep: 0.6, deeper: 0.5 }
export type Tone = keyof typeof PITCH

export const isMale = (voice: Pick<Voice, 'name'>) => MALE.test(voice.name)

/** Only voices not known to be a man's are lowered. */
export const pitchFor = (voice: Pick<Voice, 'name'> | undefined, tone: Tone) =>
  voice && !isMale(voice) ? PITCH[tone] : 1

/** The voice `speak` would use now. The list can arrive late: see `onVoicesChange`. */
export const currentVoice = () => synth && chooseVoice(synth.getVoices(), navigator.onLine)

export function onVoicesChange(listener: () => void) {
  synth?.addEventListener?.('voiceschanged', listener)
  return () => synth?.removeEventListener?.('voiceschanged', listener)
}

export function speak(text: string, tone: Tone) {
  if (!synth) return
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  const voice = currentVoice()
  if (voice) utterance.voice = voice
  utterance.pitch = pitchFor(voice, tone)
  utterance.lang = voice?.lang ?? 'ms-MY'
  synth.speak(utterance)
}

export const stopSpeaking = () => synth?.cancel()

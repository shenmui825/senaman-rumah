// Web Speech wrapper. Does nothing where speech is unsupported.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined

// Some browsers only load the voice list after it is first asked for.
synth?.getVoices()

/** Malay if installed, else Indonesian, which reads Malay text intelligibly. */
function findVoice() {
  const voices = synth?.getVoices() ?? []
  const matching = (lang: string) =>
    voices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith(lang))
  return matching('ms') ?? matching('id')
}

export function speak(text: string) {
  if (!synth) return
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  const voice = findVoice()
  if (voice) utterance.voice = voice
  utterance.lang = voice?.lang ?? 'ms-MY'
  synth.speak(utterance)
}

export const stopSpeaking = () => synth?.cancel()

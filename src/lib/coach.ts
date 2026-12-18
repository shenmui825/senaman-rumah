import { hasClips, loadVoice, playRecorded, stopRecorded } from './recorded'
import { speak, stopSpeaking, type Tone } from './speech'

/** What the coach says: the parts, which match recorded clips, and the same as one text. */
export type Announcement = { parts: string[]; text: string }

export type VoiceSource = 'recorded' | 'device'

/** How long the first line may wait for the recordings to load before the device's voice says it. */
const WAIT_MS = 2500

/** Counts announcements, so one still waiting for the recordings gives way to a newer one. */
let latest = 0

/** The recorded voice where every part has a clip, else the device's voice. */
export async function announce({ parts, text }: Announcement, source: VoiceSource, tone: Tone) {
  stopCoach()
  const id = ++latest
  if (source === 'recorded' && hasClips(parts)) {
    const timeout = new Promise<false>((resolve) => setTimeout(() => resolve(false), WAIT_MS))
    await Promise.race([loadVoice(), timeout])
    if (id !== latest) return
    if (playRecorded(parts)) return
  }
  speak(text, tone)
}

export function stopCoach() {
  latest++
  stopRecorded()
  stopSpeaking()
}

/** "Bersedia. Bicep Curl, 12 ulangan." */
export const leadIn = (lead: string, name: string, amount: string): Announcement => ({
  parts: [lead, name, amount],
  text: `${lead}. ${name}, ${amount}.`,
})

export const says = (...parts: string[]): Announcement => ({
  parts,
  text: parts.map((p) => `${p}.`).join(' '),
})

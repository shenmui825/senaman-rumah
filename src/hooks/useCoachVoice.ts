import { useEffect, useRef } from 'react'
import { speak, stopSpeaking } from '../lib/speech'
import { useSettings } from '../store/settings'

/** Reads `text` once each time `cue` changes, while enabled. */
export function useCoachVoice(cue: string, text: string, enabled: boolean) {
  const spoken = useRef('')

  useEffect(() => {
    if (!enabled) return stopSpeaking()
    if (spoken.current === cue) return
    spoken.current = cue
    if (text) speak(text, useSettings.getState().tone)
  }, [cue, text, enabled])

  useEffect(
    () => () => {
      spoken.current = ''
      stopSpeaking()
    },
    [],
  )
}

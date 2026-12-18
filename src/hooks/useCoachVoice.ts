import { useEffect, useRef } from 'react'
import { announce, stopCoach, type Announcement } from '../lib/coach'
import { loadVoice } from '../lib/recorded'
import { useSettings } from '../store/settings'

/** Says `announcement` once each time `cue` changes, while enabled. */
export function useCoachVoice(cue: string, announcement: Announcement | undefined, enabled: boolean) {
  const spoken = useRef('')

  useEffect(() => {
    void loadVoice()
  }, [])

  useEffect(() => {
    if (!enabled) return stopCoach()
    if (spoken.current === cue) return
    spoken.current = cue
    if (!announcement) return
    const { voiceSource, tone } = useSettings.getState()
    void announce(announcement, voiceSource, tone)
  }, [cue, announcement, enabled])

  useEffect(
    () => () => {
      spoken.current = ''
      stopCoach()
    },
    [],
  )
}

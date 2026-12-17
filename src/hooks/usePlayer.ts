import { useCallback, useEffect, useRef, useState } from 'react'
import { advance, type PlayerContext, type PlayerState } from '../lib/player'

const TICK_MS = 100

type Options = {
  initial: PlayerState
  context: PlayerContext
  autoStart: boolean
  onChange: (before: PlayerState, after: PlayerState) => void
  /** Called whenever the player moves to another set, and once when it is done. */
  onMove: (state: PlayerState) => void
}

export function usePlayer({ initial, context, autoStart, onChange, onMove }: Options) {
  const [state, setState] = useState(initial)
  const [running, setRunning] = useState(autoStart)
  const latest = useRef({ state, context, onChange, onMove })
  latest.current.context = context
  latest.current.onChange = onChange
  latest.current.onMove = onMove

  const update = useCallback((change: (state: PlayerState) => PlayerState) => {
    const before = latest.current.state
    const after = change(before)
    if (after === before) return
    latest.current.state = after
    setState(after)
    latest.current.onChange(before, after)
    if (after.phase === 'done') setRunning(false)
    if (after.position !== before.position) latest.current.onMove(after)
  }, [])

  useEffect(() => {
    if (!running) return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      const dt = (now - last) / 1000
      last = now
      update((s) => advance(s, dt, latest.current.context))
    }, TICK_MS)
    return () => clearInterval(id)
  }, [running, update])

  // Leaving the app pauses, rather than counting reps nobody is doing.
  useEffect(() => {
    const onHide = () => document.hidden && setRunning(false)
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])

  return { state, running, setRunning, update }
}

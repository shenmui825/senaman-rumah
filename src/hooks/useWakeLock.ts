import { useEffect } from 'react'

/** Keeps the screen on while `active`, where the browser allows it. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !navigator.wakeLock) return
    let lock: WakeLockSentinel | undefined
    let released = false
    navigator.wakeLock.request('screen').then(
      (l) => {
        if (released) void l.release()
        else lock = l
      },
      () => {}, // refused, e.g. in battery saver: the workout still works
    )
    return () => {
      released = true
      void lock?.release()
    }
  }, [active])
}

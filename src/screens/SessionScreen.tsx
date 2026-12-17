import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Player } from '../components/player/Player'
import { Summary } from '../components/player/Summary'
import type { PlayerState } from '../lib/player'
import { getExercise } from '../lib/session'
import { useHistory } from '../store/history'
import { usePlan } from '../store/plan'
import { useSessions, type SessionKey } from '../store/sessions'

type Result = { state: PlayerState; total: number; day?: number }

export function SessionScreen() {
  const key = useParams().key as SessionKey
  const navigate = useNavigate()
  const session = useSessions((s) => s.active[key])
  const { saveProgress, clear } = useSessions()
  const completeDay = usePlan((s) => s.completeDay)
  const addWorkout = useHistory((s) => s.add)
  const [result, setResult] = useState<Result>()

  const home = key === 'quick' ? '/latihan' : '/pelan'
  const close = () => navigate(home, { replace: true })

  if (result)
    return <Summary result={result.state} total={result.total} day={result.day} onClose={close} />

  // The second case: an exercise was removed from exercises.json since the session started.
  if (!session || session.items.some((i) => !getExercise(i.exerciseId)))
    return <Navigate to={home} replace />

  const onMove = (state: PlayerState) => {
    if (state.phase !== 'done') return saveProgress(key, state)

    // Saved right away, not on leaving the summary, so closing the app loses nothing.
    const { focus, level, day, items } = session
    const { seconds, kcal, finished } = state
    if (finished > 0) {
      addWorkout({ seconds, kcal, focus, level, day })
      if (day)
        completeDay(level, day, {
          focus,
          minutes: Math.round(seconds / 60),
          kcal: Math.round(kcal),
        })
    }
    setResult({ state, total: items.length, day })
    clear(key)
  }

  return <Player session={session} onMove={onMove} onClose={close} />
}

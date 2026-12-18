import { ArrowLeft, ArrowRight, Info, Pause, Play, Plus, Volume2, VolumeOff, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { EQUIPMENT } from '../../data/catalog'
import { leadIn, says } from '../../lib/coach'
import { useCoachVoice } from '../../hooks/useCoachVoice'
import { usePlayer } from '../../hooks/usePlayer'
import { useWakeLock } from '../../hooks/useWakeLock'
import { focusLabel } from '../../lib/plan'
import {
  addRest,
  cueBetween,
  currentCount,
  EXTRA_REST_SECONDS,
  onSecondSide,
  phaseLength,
  previous,
  skip,
  type PlayerState,
} from '../../lib/player'
import { playCue } from '../../lib/sound'
import { formatAmount, getExercise, speakAmount } from '../../lib/session'
import type { ActiveSession } from '../../store/sessions'
import { useSettings } from '../../store/settings'
import { useWeightKg } from '../../store/weight'
import { Button } from '../Button'
import { DumbbellIcon } from '../icons'
import { ExerciseMedia } from './ExerciseMedia'

type Props = {
  session: ActiveSession
  onMove: (state: PlayerState) => void
  onClose: () => void
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function Player({ session, onMove, onClose }: Props) {
  const { items, level } = session
  const kg = useWeightKg()
  const { beeps, voice, muted, toggleMuted, restSeconds, readySeconds } = useSettings()
  const context = { items, level, kg, rest: restSeconds, ready: readySeconds }
  const soundOn = !muted && (beeps || voice)

  const [initial] = useState<PlayerState>(() => ({
    position: session.position,
    seconds: session.seconds,
    kcal: session.kcal,
    finished: session.finished,
    phase: 'ready',
    t: 0,
    extraRest: 0,
  }))
  const { state, running, setRunning, update } = usePlayer({
    initial,
    context,
    // After a reload nothing has been tapped yet, and browsers block speech until it is.
    autoStart: navigator.userActivation?.hasBeenActive ?? false,
    onChange: (before, after) => {
      const cue = cueBetween(before, after, context)
      if (cue && beeps && !muted) void playCue(cue)
    },
    onMove,
  })
  useWakeLock(running)

  // Once done, the parent swaps in the summary; keep showing the last set until then.
  const index = Math.min(state.position, items.length - 1)
  const item = items[index]
  const exercise = getExercise(item.exerciseId)!
  const tip = exercise.tips[(item.set - 1) % exercise.tips.length]
  const secondSide = onSecondSide(state, item)
  const { phase } = state
  const resting = phase === 'rest'
  const remaining = Math.ceil(phaseLength(state, context) - state.t)

  const announcement = secondSide
    ? says('Tukar sisi')
    : phase === 'work'
      ? says('Mula', tip)
      : phase === 'done'
        ? undefined
        : leadIn(resting ? 'Rehat. Seterusnya' : 'Bersedia', exercise.name, speakAmount(item))
  useCoachVoice(`${index}-${phase}-${secondSide}`, announcement, voice && !muted && running)

  const total = item.reps ?? item.seconds!
  const counter =
    phase === 'work'
      ? `${currentCount(state, item)} / ${total}`
      : resting
        ? clock(remaining)
        : String(remaining)

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-4 px-gutter compact:gap-2.5 pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(env(safe-area-inset-bottom)+16px)] short:grid short:max-w-none short:grid-cols-[1fr_1fr] short:grid-rows-[auto_auto_auto_1fr_auto] short:gap-x-5 short:gap-y-2 short:py-3 short:pr-[max(20px,env(safe-area-inset-right))] short:pl-[max(20px,env(safe-area-inset-left))]">
      <header className="flex items-center gap-2 short:col-start-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup sesi"
          className="-ml-3 flex size-touch shrink-0 cursor-pointer items-center justify-center text-muted"
        >
          <X size={22} aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex gap-1" aria-hidden>
            {items.map((_, i) => (
              <span
                key={i}
                className={`h-[5px] flex-1 rounded-full ${i < state.position ? 'bg-accent' : i === index ? 'bg-accent/45' : 'bg-track'}`}
              />
            ))}
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
            <DumbbellIcon size={13} aria-hidden />
            Senaman {index + 1} daripada {items.length}
            {item.sets > 1 && ` • Set ${item.set}/${item.sets}`}
          </p>
        </div>
        <Link
          to={`/latihan/senaman/${exercise.id}`}
          aria-label={`Butiran ${exercise.name}`}
          className="-mr-3 flex size-touch shrink-0 items-center justify-center text-muted"
        >
          <Info size={22} aria-hidden />
        </Link>
      </header>

      <div className="short:col-start-2">
        <h1
          aria-live="polite"
          className="font-display text-[32px] leading-none font-bold uppercase short:text-2xl compact:text-2xl"
        >
          {resting ? 'Rehat' : exercise.name}
        </h1>
        <p className="mt-1.5 text-[13px] text-muted short:mt-1">
          {resting ? (
            <>
              Seterusnya: <span className="font-medium text-ink">{exercise.name}</span>
            </>
          ) : (
            <span className="uppercase">
              {EQUIPMENT[exercise.equipment]} • {focusLabel(exercise.focus)}
            </span>
          )}
        </p>
      </div>

      <div className="relative min-h-40 flex-1 basis-40 overflow-hidden rounded-card border border-line bg-radial from-accent-soft to-bg short:col-start-1 short:row-span-full short:row-start-1 short:min-h-0">
        <div className="absolute inset-0">
          <ExerciseMedia
            exercise={exercise}
            playing={running}
            cue={`${index}-${phase}`}
            swapped={secondSide}
          />
        </div>
      </div>

      <div className="short:col-start-2 short:flex short:items-end short:gap-3 compact:flex compact:items-end compact:gap-3">
        <p
          role="timer"
          className="font-display text-5xl leading-none font-bold tabular-nums short:text-4xl compact:text-4xl"
        >
          {counter}
        </p>
        <p className="mt-1.5 text-[15px]">
          {phase === 'ready' && <span className="text-accent">Bersedia • </span>}
          {secondSide ? (
            <span className="text-accent">Tukar sisi</span>
          ) : (
            formatAmount(item)
          )}
        </p>
      </div>

      <section
        aria-label="Tip jurulatih"
        className="flex items-center gap-3 rounded-card border border-line bg-card p-3 short:col-start-2 short:self-center short:p-2 compact:p-2"
      >
        <button
          type="button"
          onClick={() => {
            if (!soundOn) void playCue('set') // so it is clear that sound is on
            toggleMuted()
          }}
          aria-pressed={soundOn}
          aria-label="Bunyi dan suara jurulatih"
          className={`flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-control ${
            soundOn ? 'bg-accent-soft text-accent' : 'bg-track text-muted'
          }`}
        >
          {soundOn ? <Volume2 size={22} aria-hidden /> : <VolumeOff size={22} aria-hidden />}
        </button>
        <div>
          <p className="text-sm leading-snug">{tip}</p>
          <p className="mt-0.5 text-xs font-semibold text-warn uppercase">Tip jurulatih</p>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2.5 short:col-start-2 short:grid-cols-[1fr_1.4fr_1fr] short:gap-2">
        <Button
          className="col-span-2 h-12 short:order-2 short:col-span-1 short:h-11 short:px-2"
          onClick={() => setRunning(!running)}
        >
          {running ? (
            <Pause size={18} fill="currentColor" aria-hidden />
          ) : (
            <Play size={18} fill="currentColor" aria-hidden />
          )}
          {running ? 'Jeda' : 'Teruskan'}
        </Button>
        {resting ? (
          <Button
            variant="outline"
            className="short:order-1 short:px-2"
            onClick={() => update(addRest)}
          >
            <Plus size={18} aria-hidden />
            {EXTRA_REST_SECONDS} saat
          </Button>
        ) : (
          <Button
            variant="outline"
            className="short:order-1 short:px-2"
            disabled={index === 0}
            onClick={() => update(previous)}
          >
            <ArrowLeft size={18} aria-hidden />
            Sebelum
          </Button>
        )}
        <Button
          variant="outline"
          className="short:order-3 short:px-2"
          onClick={() => update((s) => skip(s, context))}
        >
          Langkau
          <ArrowRight size={18} aria-hidden />
        </Button>
      </div>
    </main>
  )
}

import { Component, lazy, Suspense, useState, type ReactNode } from 'react'
import type { Exercise } from '../../data/exercises'
import { FocusFigure } from '../FocusArt'

// Three.js is large, so it only loads with the player.
const Viewer3D = lazy(() => import('./Viewer3D'))

const BASE = import.meta.env.BASE_URL

type Props = {
  exercise: Exercise
  playing: boolean
  /** Changing this starts the movement again from the beginning. */
  cue: string
  /** Show the other side, for exercises that finish one side first. */
  swapped?: boolean
}

/** Shows whatever media the exercise has. */
export function ExerciseMedia({ exercise, playing, cue, swapped }: Props) {
  const media = exercise.media ?? { type: '3d' }
  switch (media.type) {
    case 'image':
      return <img src={BASE + media.src} alt={exercise.name} className="size-full object-cover" />
    case 'video':
      return (
        <ClipPlayer
          key={media.src}
          src={BASE + media.src}
          poster={media.poster && BASE + media.poster}
          playing={playing}
        />
      )
    case '3d':
      return <Mannequin exercise={exercise} playing={playing} cue={cue} swapped={swapped} />
  }
}

function supportsWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}

function Mannequin(props: Props) {
  const [webgl] = useState(supportsWebGL)
  const drawing = <FocusFigure focus={props.exercise.focus} />
  if (!webgl) return drawing
  return (
    <FallbackBoundary fallback={drawing}>
      <Suspense fallback={null}>
        <Viewer3D {...props} />
      </Suspense>
    </FallbackBoundary>
  )
}

/** Shows the drawing if the 3D code fails to load or start. */
class FallbackBoundary extends Component<{ fallback: ReactNode; children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function ClipPlayer({ src, poster, playing }: { src: string; poster?: string; playing: boolean }) {
  return (
    <video
      ref={(video) => {
        if (playing) video?.play().catch(() => {})
        else video?.pause()
      }}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      className="size-full object-contain"
    />
  )
}

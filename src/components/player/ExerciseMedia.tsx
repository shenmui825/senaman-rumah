import type { Exercise } from '../../data/exercises'
import { FocusFigure } from '../FocusArt'

const BASE = import.meta.env.BASE_URL

type Props = { exercise: Exercise; playing: boolean }

/** Shows whatever media the exercise has. The 3D mannequin (phase 5) plugs in here. */
export function ExerciseMedia({ exercise, playing }: Props) {
  const media = exercise.media ?? { type: '3d' }
  switch (media.type) {
    case 'image':
      return <img src={BASE + media.src} alt={exercise.name} className="size-full object-contain" />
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
      return <FocusFigure focus={exercise.focus} />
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

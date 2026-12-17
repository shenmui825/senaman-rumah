import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Rotate3d } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { MathUtils, type Group } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { getAnimation } from '../../data/animations'
import type { Exercise } from '../../data/exercises'
import { SECONDS_PER_REP } from '../../lib/session'
import { Mannequin } from '../../three/mannequin'
import { samplePose, type View } from '../../three/pose'
import { MuscleIcon } from '../icons'

type Props = { exercise: Exercise; playing: boolean; cue: string }

const VIEWS: { id: View; label: string; azimuth: number }[] = [
  { id: 'front', label: 'Depan', azimuth: 0 },
  { id: 'side', label: 'Sisi', azimuth: -Math.PI / 2 },
  { id: 'back', label: 'Belakang', azimuth: Math.PI },
]
const SPEEDS = [0.5, 1]

const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()

export default function Viewer3D({ exercise, playing, cue }: Props) {
  const animation = getAnimation(exercise.animation)
  // The user's own choice of view; null follows what suits the exercise.
  const [chosen, setChosen] = useState<View | 'free' | null>(null)
  const [speed, setSpeed] = useState(1)
  const [muscles, setMuscles] = useState(true)
  const view = chosen ?? animation.view

  return (
    <div className="relative size-full">
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        frameloop={playing ? 'always' : 'demand'}
        camera={{ fov: 28, position: [0, 1.4, 5] }}
        className="cursor-grab touch-none active:cursor-grabbing"
        aria-label={`Model 3D ${exercise.name}`}
        role="img"
      >
        <Figure
          exercise={exercise}
          playing={playing}
          cue={cue}
          speed={speed}
          muscles={muscles}
        />
        <Lights />
        <Floor />
        <CameraRig view={view} onDrag={() => setChosen('free')} />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-2 top-1 flex justify-between gap-1.5">
        <Pill>
          <span className="flex h-touch items-center gap-1.5 px-3 text-xs text-muted">
            <Rotate3d size={15} aria-hidden />
            <span className="compact:hidden">3D • Seret untuk putar 360°</span>
            <span className="hidden compact:inline">Putar 360°</span>
          </span>
        </Pill>
        <Pill>
          <button
            type="button"
            aria-pressed={muscles}
            aria-label="Sorot otot sasaran"
            onClick={() => setMuscles(!muscles)}
            className={`pointer-events-auto flex h-touch cursor-pointer items-center gap-1.5 px-3 text-xs ${muscles ? 'text-ink' : 'text-muted'}`}
          >
            <MuscleIcon size={15} className={muscles ? 'text-muscle' : ''} aria-hidden />
            Otot
          </button>
        </Pill>
      </div>

      <div className="pointer-events-none absolute inset-x-2 bottom-1 flex justify-between gap-1.5">
        <Pill label="Sudut kamera">
          {VIEWS.map(({ id, label }) => (
            <Choice key={id} active={view === id} onClick={() => setChosen(id)}>
              {label}
            </Choice>
          ))}
        </Pill>
        {exercise.animation ? (
          <Pill label="Kelajuan">
            {SPEEDS.map((s) => (
              <Choice key={s} active={speed === s} onClick={() => setSpeed(s)}>
                {s}x
              </Choice>
            ))}
          </Pill>
        ) : (
          <Pill>
            <span className="flex h-touch items-center px-3 text-xs whitespace-nowrap text-muted">
              Tiada animasi
            </span>
          </Pill>
        )}
      </div>
    </div>
  )
}

/** Looks 32px tall, like the design, around controls that are 44px tall to the finger. */
function Pill({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div
      role={label && 'group'}
      aria-label={label}
      className="relative isolate flex before:absolute before:inset-x-0 before:inset-y-1.5 before:-z-10 before:rounded-full before:border before:border-line before:bg-nav/85"
    >
      {children}
    </div>
  )
}

type ChoiceProps = { active: boolean; onClick: () => void; children: ReactNode }

function Choice({ active, onClick, children }: ChoiceProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`pointer-events-auto relative isolate flex h-touch min-w-touch cursor-pointer items-center justify-center px-2.5 text-xs transition-colors before:absolute before:inset-x-0.5 before:inset-y-2 before:-z-10 before:rounded-full ${
        active ? 'font-medium text-accent-ink before:bg-accent' : 'text-muted'
      }`}
    >
      {children}
    </button>
  )
}

type FigureProps = Props & { speed: number; muscles: boolean }

function Figure({ exercise, playing, cue, speed, muscles }: FigureProps) {
  const invalidate = useThree((s) => s.invalidate)
  const animation = getAnimation(exercise.animation)
  const seconds = useRef(0)
  const mannequin = useMemo(
    () =>
      new Mannequin({
        body: token('mannequin'),
        trim: token('mannequin-trim'),
        weight: token('mannequin-weight'),
        muscle: token('muscle'),
      }),
    [],
  )
  useEffect(() => () => mannequin.dispose(), [mannequin])

  // At 1x the movement keeps time with the rep counter, as both start on the same cue.
  useEffect(() => {
    seconds.current = 0
    invalidate()
  }, [cue, invalidate])

  useEffect(() => {
    mannequin.setDumbbells(exercise.equipment === 'dumbbell')
    mannequin.highlight(muscles ? exercise.primary : [], muscles ? exercise.secondary : [])
    invalidate()
  }, [mannequin, exercise, muscles, invalidate])

  useFrame((_, delta) => {
    if (playing) seconds.current += Math.min(delta, 0.25) * speed
    const { pose, anchor } = samplePose(animation, seconds.current / SECONDS_PER_REP)
    mannequin.setPose(pose, anchor)
  })

  return <primitive object={mannequin.root} position-z={animation.shift ?? 0} />
}

function Lights() {
  const rig = useRef<Group>(null)
  // Turns with the camera, so the figure is lit the same from every side.
  useFrame(({ camera }) => {
    rig.current!.rotation.y = Math.atan2(camera.position.x, camera.position.z)
  })
  return (
    <>
      <hemisphereLight args={[token('ink'), token('bg'), 1]} />
      <group ref={rig}>
        <directionalLight position={[1.5, 2.5, 4]} intensity={1.7} />
        {/* Coloured rims from behind, teal and warm as in the design. */}
        <directionalLight position={[-3, 2, -2]} intensity={3} color={token('accent')} />
        <directionalLight position={[3, 1.5, -2]} intensity={2} color={token('muscle')} />
      </group>
      {/* Overhead and fixed, for the shadow on the floor. */}
      <directionalLight
        castShadow
        position={[0.6, 4, 0.8]}
        intensity={0.8}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-1.5}
        shadow-camera-right={1.5}
        shadow-camera-top={1.5}
        shadow-camera-bottom={-1.5}
        shadow-radius={5}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
    </>
  )
}

function Floor() {
  return (
    <group rotation-x={-Math.PI / 2}>
      <mesh receiveShadow>
        <circleGeometry args={[1.5, 64]} />
        <shadowMaterial opacity={0.5} />
      </mesh>
      <mesh position-z={0.001}>
        <ringGeometry args={[1.1, 1.112, 96]} />
        <meshBasicMaterial color={token('accent')} transparent opacity={0.35} />
      </mesh>
    </group>
  )
}

const TARGET_Y = 0.83
const ELEVATION = 1.45 // radians from straight up: just above eye level
const VISIBLE_HEIGHT = 2.75
const VISIBLE_WIDTH = 1.9

/** Drag to orbit; choosing a view glides the camera round to it. */
function CameraRig({ view, onDrag }: { view: View | 'free'; onDrag: () => void }) {
  const { camera, gl, size, invalidate } = useThree()
  const gliding = useRef(true)
  const onDragRef = useRef(onDrag)
  onDragRef.current = onDrag

  const controls = useMemo(() => {
    const c = new OrbitControls(camera)
    c.enablePan = false
    c.enableZoom = false
    c.enableDamping = true
    c.minPolarAngle = 0.6
    c.maxPolarAngle = 1.55
    c.target.set(0, TARGET_Y, 0)
    return c
  }, [camera])

  useEffect(() => {
    const onStart = () => {
      gliding.current = false
      onDragRef.current()
    }
    const onChange = () => invalidate()
    controls.connect(gl.domElement)
    controls.addEventListener('start', onStart)
    controls.addEventListener('change', onChange)
    return () => {
      controls.removeEventListener('start', onStart)
      controls.removeEventListener('change', onChange)
      controls.disconnect()
    }
  }, [controls, gl, invalidate])

  useEffect(() => {
    if (view === 'free') return
    gliding.current = true
    invalidate()
  }, [view, invalidate])

  // Far enough back to fit the figure, whichever way round the frame is.
  const halfFov = Math.tan(MathUtils.degToRad(28 / 2))
  const distance = Math.max(VISIBLE_HEIGHT, VISIBLE_WIDTH / (size.width / size.height)) / 2 / halfFov

  useFrame((_, delta) => {
    const offset = camera.position.clone().sub(controls.target)
    let azimuth = Math.atan2(offset.x, offset.z)
    let polar = Math.acos(MathUtils.clamp(offset.y / offset.length(), -1, 1))

    if (gliding.current && view !== 'free') {
      const goal = VIEWS.find((v) => v.id === view)!.azimuth
      const turn = MathUtils.euclideanModulo(goal - azimuth + Math.PI, Math.PI * 2) - Math.PI
      const step = 1 - Math.exp(-7 * Math.min(delta, 0.1))
      azimuth += turn * step
      polar += (ELEVATION - polar) * step
      if (Math.abs(turn) < 0.002 && Math.abs(ELEVATION - polar) < 0.002) gliding.current = false
      else invalidate()
    }
    offset.setFromSphericalCoords(distance, polar, azimuth)
    camera.position.copy(controls.target).add(offset)
    controls.update()
  })

  return null
}

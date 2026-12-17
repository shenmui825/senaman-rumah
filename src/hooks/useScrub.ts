import type { KeyboardEvent, PointerEvent } from 'react'

type Options = {
  count: number
  index: number
  onChange: (index: number) => void
  /** Maps a position across the element (0 to 1) to an index. */
  locate: (fraction: number) => number
  label: string
  valueText: string
}

/**
 * Makes a chart one big target: tap or drag anywhere to read the nearest value, or use the
 * arrow keys. Single marks would be far too small to touch.
 */
export function useScrub({ count, index, onChange, locate, label, valueText }: Options) {
  const select = (i: number) => onChange(Math.max(0, Math.min(count - 1, i)))

  const onPointer = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    select(locate((e.clientX - box.left) / box.width))
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    select(index + step)
  }

  return {
    role: 'slider',
    tabIndex: 0,
    'aria-label': label,
    'aria-valuemin': 1,
    'aria-valuemax': count,
    'aria-valuenow': index + 1,
    'aria-valuetext': valueText,
    onPointerDown: onPointer,
    onPointerMove: onPointer,
    onKeyDown,
    style: { touchAction: 'pan-y' },
  } as const
}

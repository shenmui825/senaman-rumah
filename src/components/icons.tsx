import type { LucideProps } from 'lucide-react'

// Icons lucide does not have in the style of docs/design. Same props as lucide icons.

/** Rising trend line in a rounded square. */
export function ProgressIcon({ size = 24, strokeWidth = 2, ...rest }: LucideProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="4" />
      <path d="m6.5 15 3.5-4 3 2.5 4.5-5M14 8.5h3.5V12" />
    </svg>
  )
}

/** Solid diagonal dumbbell. */
export function DumbbellIcon({ size = 24, strokeWidth: _, ...rest }: LucideProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
      <g transform="rotate(45 12 12)">
        <rect x="7" y="11" width="10" height="2" />
        <rect x="3.5" y="6.5" width="4" height="11" rx="1.2" />
        <rect x="16.5" y="6.5" width="4" height="11" rx="1.2" />
        <rect x="0.5" y="9" width="2.4" height="6" rx="1" />
        <rect x="21.1" y="9" width="2.4" height="6" rx="1" />
      </g>
    </svg>
  )
}

/** A muscle belly with its fibres. */
export function MuscleIcon({ size = 24, strokeWidth: _, ...rest }: LucideProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...rest}>
      <path d="M2.5 21.5C1.5 12 8 2.5 21.5 2.5 22.5 12 16 21.5 2.5 21.5Z" fill="currentColor" />
      <path
        d="M4.5 19.5C6 12 11 6.5 19.5 4.5M8 18.5C11.500 16 16 11 18 8"
        stroke="var(--color-nav)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

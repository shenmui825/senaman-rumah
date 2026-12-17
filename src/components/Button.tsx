import type { ComponentProps } from 'react'

type Props = ComponentProps<'button'> & { variant?: 'primary' | 'outline' }

const VARIANTS = {
  primary:
    'bg-accent font-display text-lg font-bold text-accent-ink uppercase active:bg-accent/80 disabled:bg-track disabled:text-muted',
  outline: 'border border-line bg-card text-sm font-medium active:bg-track disabled:text-muted/60',
}

export function Button({ variant = 'primary', className = '', ...rest }: Props) {
  return (
    <button
      type="button"
      className={`relative flex min-h-touch cursor-pointer items-center justify-center gap-2 rounded-control px-4 transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  )
}

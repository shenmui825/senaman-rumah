import type { ReactNode } from 'react'

type Props = { title: string; subtitle: string; action?: ReactNode }

export function ScreenHeader({ title, subtitle, action }: Props) {
  return (
    <header className="mb-6">
      <div className="flex items-start justify-between gap-3">
        <h1 className="font-display text-[32px] leading-none font-bold uppercase">{title}</h1>
        {action}
      </div>
      <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
    </header>
  )
}

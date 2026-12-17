export function ScreenHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-6">
      <h1 className="font-display text-[32px] leading-none font-bold uppercase">{title}</h1>
      <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
    </header>
  )
}

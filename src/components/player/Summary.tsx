import { Check } from 'lucide-react'
import type { PlayerState } from '../../lib/player'
import { Button } from '../Button'

type Props = { result: PlayerState; total: number; day?: number; onClose: () => void }

export function Summary({ result, total, day, onClose }: Props) {
  const recorded = result.finished > 0
  const stats = [
    { label: 'Minit', value: Math.round(result.seconds / 60) },
    { label: 'Kalori', value: Math.round(result.kcal) },
    { label: 'Set siap', value: `${result.finished}/${total}` },
  ]
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-6 px-gutter py-6 text-center">
      {recorded && (
        <span className="flex size-16 items-center justify-center rounded-full bg-accent text-accent-ink short:hidden">
          <Check size={34} strokeWidth={3} aria-hidden />
        </span>
      )}
      <div>
        <h1 className="font-display text-4xl leading-none font-bold uppercase">
          {recorded ? 'Syabas!' : 'Sesi tidak direkodkan'}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {!recorded
            ? 'Semua set dilangkau. Siapkan sekurang-kurangnya satu set untuk merekodkan sesi.'
            : day
              ? `Hari ${day} selesai. Teruskan momentum anda!`
              : 'Sesi latihan anda selesai.'}
        </p>
      </div>
      {recorded && (
        <dl className="grid w-full grid-cols-3 gap-2.5">
          {stats.map(({ label, value }) => (
            <div
              key={label}
              className="flex flex-col-reverse rounded-card border border-line bg-card py-4"
            >
              <dt className="mt-1 text-xs text-muted">{label}</dt>
              <dd className="font-display text-3xl leading-none font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Button className="h-12 w-full" onClick={onClose}>
        {recorded ? 'Selesai' : 'Kembali'}
      </Button>
    </main>
  )
}

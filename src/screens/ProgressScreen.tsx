import { Card } from '../components/Card'
import { ScreenHeader } from '../components/ScreenHeader'

export function ProgressScreen() {
  return (
    <>
      <ScreenHeader title="Progress" subtitle="Ringkasan prestasi dan konsistensi anda" />
      <Card>
        <h2 className="font-display text-lg font-semibold tracking-wide text-muted uppercase">
          Rekod latihan
        </h2>
        <p className="mt-1 text-sm">Kalori, berat badan dan minit latihan akan dipaparkan di sini.</p>
      </Card>
    </>
  )
}

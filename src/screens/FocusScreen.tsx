import { Card } from '../components/Card'
import { ScreenHeader } from '../components/ScreenHeader'

export function FocusScreen() {
  return (
    <>
      <ScreenHeader title="Pilih fokus" subtitle="Pilih bahagian badan untuk sesi hari ini" />
      <Card>
        <h2 className="font-display text-lg font-semibold tracking-wide text-muted uppercase">
          Bahagian badan
        </h2>
        <p className="mt-1 text-sm">Pilihan alat dan fokus akan dipaparkan di sini.</p>
      </Card>
    </>
  )
}

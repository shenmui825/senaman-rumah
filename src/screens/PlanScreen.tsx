import { Card } from '../components/Card'
import { ScreenHeader } from '../components/ScreenHeader'

export function PlanScreen() {
  return (
    <>
      <ScreenHeader title="Pelan 30 hari" subtitle="Cabaran latihan dumbbell &amp; tanpa alat harian" />
      <Card>
        <h2 className="font-display text-lg font-semibold tracking-wide text-muted uppercase">
          Kemajuan pelan
        </h2>
        <p className="mt-1 text-sm">Pelan harian anda akan dipaparkan di sini.</p>
      </Card>
    </>
  )
}

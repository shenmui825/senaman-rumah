import { ArrowRight, List, PersonStanding } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { FocusCard } from '../components/FocusCard'
import { DumbbellIcon } from '../components/icons'
import { ScreenHeader } from '../components/ScreenHeader'
import { SegmentedControl } from '../components/SegmentedControl'
import { EQUIPMENT, FOCUS, FOCUS_IDS, knownFocus } from '../data/catalog'
import { focusLabel } from '../lib/plan'
import { buildSession } from '../lib/session'
import { usePlan } from '../store/plan'
import { useSessions } from '../store/sessions'
import { useSettings } from '../store/settings'

export function FocusScreen() {
  const navigate = useNavigate()
  const { equipment, focus, setEquipment, toggleFocus } = useSettings()
  const level = usePlan((s) => s.level)
  const startSession = useSessions((s) => s.start)
  const unfinished = useSessions((s) => s.active.quick)

  const start = () => {
    const spec = { level, equipment, focus }
    const seed = Math.floor(Date.now() / 86_400_000) // a different mix each day
    startSession('quick', { ...spec, items: buildSession({ ...spec, seed }) })
    navigate('/sesi/quick')
  }

  return (
    <>
      <ScreenHeader
        title="Pilih fokus"
        subtitle="Pilih bahagian badan untuk sesi hari ini"
        action={
          <Link
            to="/latihan/senarai"
            className="-my-1.5 -mb-3 flex min-h-touch shrink-0 items-center gap-1.5 text-sm font-medium text-accent"
          >
            <List size={18} aria-hidden />
            Senarai
          </Link>
        }
      />

      <SegmentedControl
        legend="Alat"
        value={equipment}
        onChange={setEquipment}
        options={[
          { value: 'dumbbell', label: <><DumbbellIcon size={18} aria-hidden />{EQUIPMENT.dumbbell}</> },
          { value: 'none', label: <><PersonStanding size={18} aria-hidden />{EQUIPMENT.none}</> },
        ]}
      />

      {unfinished && unfinished.position > 0 && (
        <Card className="mt-4 flex items-center gap-3 !py-3">
          <p className="flex-1 text-[13px] leading-snug text-muted">
            <span className="block text-sm font-medium text-ink">Sesi belum selesai</span>
            {focusLabel(unfinished.focus)} • {unfinished.position}/{unfinished.items.length} set
          </p>
          <Button variant="outline" onClick={() => navigate('/sesi/quick')}>
            Sambung
          </Button>
        </Card>
      )}

      <div
        role="group"
        aria-label="Bahagian badan"
        className="mt-5 grid grid-cols-2 gap-3 pb-[calc(var(--spacing-action-bar)-12px)]"
      >
        {FOCUS_IDS.map((id) => (
          <FocusCard
            key={id}
            focus={id}
            selected={focus.includes(id)}
            onToggle={() => toggleFocus(id)}
          />
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-[calc(var(--spacing-nav)+env(safe-area-inset-bottom))] z-10 h-action-bar border-t border-line bg-bg">
        <div className="mx-auto max-w-lg px-gutter pt-3">
          <p aria-live="polite" className="flex h-5 items-center justify-between gap-3 text-sm">
            <span className="shrink-0 font-medium">
              {focus.length ? `${focus.length} fokus dipilih` : 'Pilih sekurang-kurangnya satu fokus'}
            </span>
            <span className="truncate text-xs text-muted">
              {knownFocus(focus).map((f) => FOCUS[f].label).join(', ')}
            </span>
          </p>
          <Button disabled={!focus.length} onClick={start} className="mt-2.5 h-12 w-full">
            Mula latihan
            <ArrowRight size={18} className="absolute right-4" aria-hidden />
          </Button>
        </div>
      </div>
    </>
  )
}

import { ArrowRight, PersonStanding } from 'lucide-react'
import { useNavigate } from 'react-router'
import { FocusCard } from '../components/FocusCard'
import { DumbbellIcon } from '../components/icons'
import { ScreenHeader } from '../components/ScreenHeader'
import { SegmentedControl } from '../components/SegmentedControl'
import { EQUIPMENT, FOCUS, FOCUS_IDS } from '../data/catalog'
import { useSettings } from '../store/settings'

export function FocusScreen() {
  const navigate = useNavigate()
  const { equipment, focus, setEquipment, toggleFocus } = useSettings()

  return (
    <>
      <ScreenHeader title="Pilih fokus" subtitle="Pilih bahagian badan untuk sesi hari ini" />

      <SegmentedControl
        legend="Alat"
        value={equipment}
        onChange={setEquipment}
        options={[
          { value: 'dumbbell', label: <><DumbbellIcon size={18} aria-hidden />{EQUIPMENT.dumbbell}</> },
          { value: 'none', label: <><PersonStanding size={18} aria-hidden />{EQUIPMENT.none}</> },
        ]}
      />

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
              {focus.map((f) => FOCUS[f].label).join(', ')}
            </span>
          </p>
          <button
            type="button"
            disabled={!focus.length}
            onClick={() => navigate('/sesi')}
            className="relative mt-2.5 flex h-12 w-full cursor-pointer items-center justify-center rounded-card bg-accent font-display text-lg font-bold text-accent-ink uppercase transition-colors active:bg-accent/80 disabled:cursor-not-allowed disabled:bg-track disabled:text-muted"
          >
            Mula latihan
            <ArrowRight size={18} className="absolute right-4" aria-hidden />
          </button>
        </div>
      </div>
    </>
  )
}

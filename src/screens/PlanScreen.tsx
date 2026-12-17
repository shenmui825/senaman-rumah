import { ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { CompletedDayCard, CurrentDayCard, UpcomingDayCard } from '../components/DayCard'
import { ProgressBar } from '../components/ProgressBar'
import { ScreenHeader } from '../components/ScreenHeader'
import { SegmentedControl } from '../components/SegmentedControl'
import { EQUIPMENT } from '../data/catalog'
import { focusLabel, generatePlan, PLAN_DAYS, planSession } from '../lib/plan'
import { estimateSession, LEVELS, type Level } from '../lib/session'
import { currentDay, usePlan, type PlanState } from '../store/plan'
import { useSessions } from '../store/sessions'
import { useSettings } from '../store/settings'
import { useWeightKg } from '../store/weight'

export function PlanScreen() {
  const { level, plans, setLevel } = usePlan()
  const plan = plans[level]

  return (
    <>
      <ScreenHeader title="Pelan 30 hari" subtitle="Cabaran latihan dumbbell & tanpa alat harian" />
      <SegmentedControl
        legend="Level"
        value={String(level)}
        onChange={(value) => setLevel(Number(value) as Level)}
        options={LEVELS.map((l) => ({
          value: String(l),
          label: <span className="font-display text-lg font-semibold uppercase">Level {l}</span>,
        }))}
      />
      <div className="mt-5">
        {plan ? <ActivePlan key={level} level={level} plan={plan} /> : <NewPlan level={level} />}
      </div>
    </>
  )
}

function NewPlan({ level }: { level: Level }) {
  const { equipment, focus } = useSettings()
  const configure = usePlan((s) => s.configure)

  return (
    <Card>
      <h2 className="font-display text-lg font-semibold tracking-wide text-muted uppercase">
        Pelan baharu
      </h2>
      {focus.length ? (
        <>
          <p className="mt-2 font-display text-3xl font-bold uppercase">{focusLabel(focus)}</p>
          <p className="mt-1 text-sm text-muted">
            {EQUIPMENT[equipment]} • 23 hari latihan, 7 hari rehat
          </p>
          <p className="mt-3 text-sm">
            Semua bahagian badan dilatih secara bergilir, dengan fokus pilihan anda lebih kerap.
          </p>
          <Button className="mt-4 w-full" onClick={() => configure(level, equipment, focus)}>
            Mula pelan Level {level}
          </Button>
          <Link
            to="/latihan"
            className="mt-1 flex min-h-touch items-center justify-center text-sm font-medium text-accent"
          >
            Tukar alat atau fokus
          </Link>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm">Pilih alat dan fokus anda dahulu untuk menjana pelan.</p>
          <Link
            to="/latihan"
            className="mt-4 flex min-h-touch items-center justify-center rounded-control bg-accent font-display text-lg font-bold text-accent-ink uppercase"
          >
            Pilih fokus
          </Link>
        </>
      )}
    </Card>
  )
}

function ActivePlan({ level, plan }: { level: Level; plan: PlanState }) {
  const navigate = useNavigate()
  const settings = useSettings()
  const { configure, completeDay, restart } = usePlan()
  const session = useSessions((s) => s.active[`plan-${level}`])
  const startSession = useSessions((s) => s.start)
  const kg = useWeightKg()
  const [showAll, setShowAll] = useState(false)

  const days = generatePlan(plan.focus)
  const done = plan.completed.length
  const today = days[currentDay(plan) - 1]
  const config = { level, equipment: plan.equipment, focus: plan.focus }

  const choiceChanged =
    settings.focus.length > 0 &&
    (settings.equipment !== plan.equipment || settings.focus.join() !== plan.focus.join())

  const onToday = () => {
    if (today.rest) return completeDay(level, today.day, { focus: [], minutes: 0, kcal: 0 })
    if (!session)
      startSession(`plan-${level}`, {
        level,
        day: today.day,
        equipment: plan.equipment,
        focus: today.focus,
        items: planSession(config, today.day, today.focus),
      })
    navigate(`/sesi/plan-${level}`)
  }

  // Only the latest finished day shows, so today stays near the top late in the plan.
  const hidden = showAll ? 0 : Math.max(0, done - 1)

  return (
    <>
      <Card>
        <h2 className="font-display text-lg font-semibold tracking-wide text-muted uppercase">
          Kemajuan pelan
        </h2>
        <p className="mt-1.5 font-display text-3xl font-bold uppercase">
          Hari {Math.min(done + 1, PLAN_DAYS)} / {PLAN_DAYS}
        </p>
        <p className="mt-0.5 text-sm text-muted">
          {Math.round((done / PLAN_DAYS) * 100)}% selesai • {PLAN_DAYS - done} hari berbaki
        </p>
        <ProgressBar value={done / PLAN_DAYS} label="Kemajuan pelan" className="mt-3 !h-2" />
        <p className="mt-3 text-sm">
          {!today
            ? 'Tahniah! Anda telah menamatkan pelan 30 hari.'
            : today.rest
              ? `Hari ${today.day} ialah hari rehat • Biar otot anda pulih`
              : `Sesi Hari ${today.day} menanti • Teruskan momentum anda!`}
        </p>
        {!today && (
          <Button className="mt-4 w-full" onClick={() => restart(level)}>
            Ulang pelan Level {level}
          </Button>
        )}
      </Card>

      {today && choiceChanged && (
        <Card className="mt-3 flex items-center gap-3 !py-3">
          <p className="flex-1 text-[13px] leading-snug text-muted">
            Fokus anda kini {focusLabel(settings.focus)} ({EQUIPMENT[settings.equipment]}). Guna
            untuk hari yang berbaki?
          </p>
          <Button
            variant="outline"
            onClick={() => configure(level, settings.equipment, settings.focus)}
          >
            Kemas kini
          </Button>
        </Card>
      )}

      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-2 flex min-h-touch w-full cursor-pointer items-center justify-center gap-1.5 text-sm font-medium text-accent"
        >
          <ChevronUp size={16} aria-hidden />
          Tunjuk {hidden} hari sebelumnya
        </button>
      )}

      <ol className={`space-y-3 ${hidden ? 'mt-1' : 'mt-5'}`}>
        {days.slice(hidden).map((day) => {
          const result = plan.completed[day.day - 1]
          if (result) return <CompletedDayCard key={day.day} day={day} result={result} />

          const estimate = day.rest
            ? undefined
            : estimateSession(planSession(config, day.day, day.focus), level, kg, settings.restSeconds)
          return day === today ? (
            <CurrentDayCard
              key={day.day}
              day={day}
              estimate={estimate}
              equipment={plan.equipment}
              progress={session && session.position / session.items.length}
              onAction={onToday}
            />
          ) : (
            <UpcomingDayCard key={day.day} day={day} estimate={estimate} />
          )
        })}
      </ol>
    </>
  )
}

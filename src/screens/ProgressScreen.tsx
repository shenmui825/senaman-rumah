import { Flame, Pencil, Plus, Timer, TrendingDown, TrendingUp, Weight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { GoalSheet } from '../components/progress/GoalSheet'
import { WeekBars } from '../components/progress/WeekBars'
import { WeightChart } from '../components/progress/WeightChart'
import { WeightSheet } from '../components/progress/WeightSheet'
import { ScreenHeader } from '../components/ScreenHeader'
import { DAY_NAMES, shortDate } from '../lib/dates'
import { DEFAULT_WEIGHT_KG } from '../lib/session'
import { weekStats, weightTrend, type Week } from '../lib/stats'
import { useHistory } from '../store/history'
import { useProfile } from '../store/profile'
import { useSettings } from '../store/settings'
import { useWeight } from '../store/weight'

export function ProgressScreen() {
  return (
    <>
      <ScreenHeader title="Progress" subtitle="Ringkasan prestasi dan konsistensi anda" />
      <div className="space-y-3.5">
        <CaloriesCard />
        <WeightCard />
        <MinutesCard />
      </div>
    </>
  )
}

type TitleProps = { icon: ReactNode; title: string; subtitle?: string; action?: ReactNode }

function CardTitle({ icon, title, subtitle, action }: TitleProps) {
  return (
    <div className="flex items-start gap-2.5">
      <span aria-hidden>{icon}</span>
      <div className="flex-1">
        <h2 className="font-display text-lg leading-tight font-semibold tracking-wide text-muted uppercase">
          {title}
        </h2>
        {subtitle && <p className="text-[13px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

type FigureProps = { week: Week; day: number; unit: string; children: ReactNode }

/** The value for the selected day, beside the week's bars. */
function DayFigure({ week, day, unit, children }: FigureProps) {
  return (
    <div className="min-w-0 flex-1">
      <p className="font-display text-3xl leading-none font-bold">
        {Math.round(week.values[day])} {unit}
      </p>
      <p className="mt-1 text-sm text-muted">{day === week.today ? 'hari ini' : DAY_NAMES[day]}</p>
      <div className="mt-2 text-[13px] leading-snug">{children}</div>
    </div>
  )
}

function comparison({ change }: Week) {
  if (change === null) return null
  const percent = Math.round(change * 100)
  if (percent === 0) return 'Sama seperti minggu lepas'
  return `${percent > 0 ? '+' : '−'}${Math.abs(percent)}% dari minggu lepas`
}

function CaloriesCard() {
  const workouts = useHistory((s) => s.workouts)
  const week = weekStats(workouts, 'kcal')
  const [day, setDay] = useState(week.today)

  return (
    <Card>
      <CardTitle
        icon={<Flame size={20} className="text-warn" />}
        title="Kalori dibakar"
        subtitle={`Purata ${Math.round(week.average)} kal / hari`}
      />
      <div className="mt-4 flex items-end gap-3">
        <DayFigure week={week} day={day} unit="kal">
          <p className="text-warn">{comparison(week)}</p>
        </DayFigure>
        <WeekBars
          week={week}
          selected={day}
          onSelect={setDay}
          label="Kalori minggu ini"
          unit="kal"
          todayClass="bg-warn"
        />
      </div>
    </Card>
  )
}

function WeightCard() {
  const entries = useWeight((s) => s.entries)
  const { start, points, latest, change } = weightTrend(entries)
  const target = useProfile((s) => s.targetKg)
  const [open, setOpen] = useState(false)

  return (
    <Card>
      <CardTitle
        icon={<Weight size={20} className="text-accent" />}
        title="Berat badan"
        action={<span className="pt-0.5 text-[13px] text-muted">30 hari lepas</span>}
      />
      {latest ? (
        <p className="mt-3 flex items-baseline gap-2.5">
          <span className="font-display text-3xl leading-none font-bold">
            {latest.kg.toFixed(1)} kg
          </span>
          {change !== null && <WeightChange kg={change} />}
        </p>
      ) : (
        <p className="mt-3 text-sm">
          Catat berat anda untuk melihat perubahan. Buat masa ini, kalori dianggar untuk{' '}
          {DEFAULT_WEIGHT_KG} kg.
        </p>
      )}
      {latest && target > 0 && (
        <p className="mt-2 text-[13px] text-warn">{targetStatus(latest.kg, target)}</p>
      )}
      {points.length > 0 && (
        <div className="mt-5">
          <WeightChart points={points} start={start} />
        </div>
      )}
      {latest && !points.length && (
        <p className="mt-2 text-sm text-muted">
          Catatan terakhir pada {shortDate(latest.date)}. Tiada catatan dalam 30 hari lepas.
        </p>
      )}
      <Button variant="outline" className="mt-4 w-full" onClick={() => setOpen(true)}>
        <Plus size={18} className="text-accent" aria-hidden />
        Catat berat
      </Button>
      {open && <WeightSheet onClose={() => setOpen(false)} />}
    </Card>
  )
}

function targetStatus(kg: number, target: number) {
  const left = Math.abs(kg - target).toFixed(1)
  const goal = `sasaran ${target.toFixed(1)} kg`
  return left === '0.0' ? `Tepat pada ${goal}` : `${left} kg lagi ke ${goal}`
}

function WeightChange({ kg }: { kg: number }) {
  const size = Math.abs(kg).toFixed(1)
  if (size === '0.0') return <span className="text-[13px] text-accent">Tiada perubahan</span>
  const Trend = kg > 0 ? TrendingUp : TrendingDown
  return (
    <span className="flex items-center gap-1 text-[13px] text-accent">
      <Trend size={14} aria-hidden />
      {kg > 0 ? '+' : '−'}
      {size} kg dalam 30 hari
    </span>
  )
}

function goalStatus(minutes: number, goal: number, isToday: boolean) {
  const left = goal - Math.round(minutes)
  if (left <= 0) return 'Sasaran tercapai!'
  if (!isToday) return 'Sasaran tidak tercapai'
  return minutes >= goal * 0.7 ? 'Hampir capai sasaran' : `${left} min lagi ke sasaran`
}

function MinutesCard() {
  const workouts = useHistory((s) => s.workouts)
  const goal = useSettings((s) => s.goalMinutes)
  const week = weekStats(workouts, 'minutes')
  const [day, setDay] = useState(week.today)
  const [open, setOpen] = useState(false)

  return (
    <Card>
      <CardTitle
        icon={<Timer size={20} className="text-accent" />}
        title="Minit latihan"
        subtitle={`Sasaran harian: ${goal} min`}
        action={
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Ubah sasaran harian"
            className="-mt-2.5 -mr-3 flex size-touch cursor-pointer items-center justify-center text-muted"
          >
            <Pencil size={17} aria-hidden />
          </button>
        }
      />
      <div className="mt-4 flex items-end gap-3">
        <DayFigure week={week} day={day} unit="min">
          <p className="text-warn">{goalStatus(week.values[day], goal, day === week.today)}</p>
          <p className="text-muted">{comparison(week)}</p>
        </DayFigure>
        <WeekBars
          week={week}
          selected={day}
          onSelect={setDay}
          label="Minit latihan minggu ini"
          unit="minit"
          goal={goal}
        />
      </div>
      {open && <GoalSheet onClose={() => setOpen(false)} />}
    </Card>
  )
}

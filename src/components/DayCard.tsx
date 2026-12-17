import { BadgeCheck, Check, Coffee, Lock, Play } from 'lucide-react'
import type { ReactNode } from 'react'
import { EQUIPMENT, type Equipment } from '../data/catalog'
import { focusLabel, type PlanDay } from '../lib/plan'
import type { CompletedDay } from '../store/plan'
import { Button } from './Button'
import { ProgressBar } from './ProgressBar'

type Estimate = { minutes: number; kcal: number }
const REST_TEXT = 'Pemulihan otot & regangan'
const summary = ({ minutes, kcal }: Estimate) => `${minutes} min • ${kcal} kcal`

type RowProps = {
  day: number
  icon: ReactNode
  bright?: boolean
  lines: string[]
  status: ReactNode
}

function Row({ day, icon, bright, lines, status }: RowProps) {
  return (
    <li className="flex items-center gap-3 rounded-card border border-line bg-card p-3.5">
      {icon}
      <div className="min-w-0 flex-1">
        <h3
          className={`font-display text-lg leading-tight font-semibold uppercase ${bright ? '' : 'text-muted'}`}
        >
          Hari {day}
        </h3>
        {lines.map((line) => (
          <p key={line} className="text-[13px] leading-snug text-muted">
            {line}
          </p>
        ))}
      </div>
      {status}
    </li>
  )
}

function IconBox({ active, children }: { active?: boolean; children: ReactNode }) {
  return (
    <span
      aria-hidden
      className={`flex size-9 shrink-0 items-center justify-center rounded-control ${
        active ? 'bg-accent-soft text-accent' : 'bg-track text-muted'
      }`}
    >
      {children}
    </span>
  )
}

const RestBadge = () => (
  <span className="rounded-md bg-warn px-2 py-1 text-[11px] font-semibold text-accent-ink uppercase">
    Rehat
  </span>
)

export function CompletedDayCard({ day, result }: { day: PlanDay; result: CompletedDay }) {
  return (
    <Row
      day={day.day}
      icon={
        <IconBox active>
          <span className="flex size-[18px] items-center justify-center rounded-full bg-accent text-accent-ink">
            <Check size={12} strokeWidth={3} />
          </span>
        </IconBox>
      }
      lines={day.rest ? [REST_TEXT] : [focusLabel(result.focus), summary(result)]}
      status={
        <span className="flex flex-col items-center gap-0.5 text-[10px] text-accent uppercase">
          <BadgeCheck size={22} className="fill-accent stroke-accent-ink" aria-hidden />
          Selesai
        </span>
      }
    />
  )
}

export function UpcomingDayCard({ day, estimate }: { day: PlanDay; estimate?: Estimate }) {
  if (day.rest)
    return (
      <Row
        day={day.day}
        bright
        icon={<IconBox><Coffee size={18} /></IconBox>}
        lines={[REST_TEXT]}
        status={<RestBadge />}
      />
    )
  return (
    <Row
      day={day.day}
      icon={<IconBox><Lock size={16} /></IconBox>}
      lines={[focusLabel(day.focus), ...(estimate ? [summary(estimate)] : [])]}
      status={
        <span className="flex items-center gap-1.5 text-xs text-muted">
          <Lock size={12} aria-hidden />
          Terkunci
        </span>
      }
    />
  )
}

type CurrentProps = {
  day: PlanDay
  estimate?: Estimate
  equipment: Equipment
  /** 0 to 1 when a session is in progress, otherwise undefined. */
  progress?: number
  onAction: () => void
}

export function CurrentDayCard({ day, estimate, equipment, progress, onAction }: CurrentProps) {
  const started = progress !== undefined
  return (
    <li
      aria-current="step"
      className="flex items-center gap-3 rounded-card border-2 border-accent bg-accent-card p-3.5"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-lg leading-tight font-semibold uppercase">
            Hari {day.day}
          </h3>
          <span className="rounded bg-track px-1.5 py-0.5 text-[11px] font-medium">Hari ini</span>
          {day.rest && <RestBadge />}
        </div>
        <p className="mt-1 text-sm">{day.rest ? REST_TEXT : focusLabel(day.focus)}</p>
        {estimate && (
          <p className="text-[13px] text-muted">
            {summary(estimate)} • {EQUIPMENT[equipment]}
          </p>
        )}
        {started && (
          <div className="mt-2 flex items-center gap-2">
            <ProgressBar value={progress} label={`Progres Hari ${day.day}`} className="w-20" />
            <span className="text-[11px] text-muted">Progres: {Math.round(progress * 100)}%</span>
          </div>
        )}
      </div>
      <Button onClick={onAction} className="shrink-0 !text-base">
        {day.rest ? <Check size={16} aria-hidden /> : <Play size={14} fill="currentColor" aria-hidden />}
        {day.rest ? 'Selesai' : started ? 'Sambung' : 'Mula'}
      </Button>
    </li>
  )
}

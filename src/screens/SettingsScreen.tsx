import { ChevronRight, Pencil, UserRound } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Card } from '../components/Card'
import { GoalSheet } from '../components/progress/GoalSheet'
import { ScreenHeader } from '../components/ScreenHeader'
import { SegmentedControl } from '../components/SegmentedControl'
import { DataCard } from '../components/settings/DataCard'
import { ProfileSheet } from '../components/settings/ProfileSheet'
import { SoundCard } from '../components/settings/SoundCard'
import { TargetWeightSheet } from '../components/settings/TargetWeightSheet'
import { dayKey } from '../lib/dates'
import { ADULT_AGE, ageOn, bmiLabel, bodyMassIndex, restingCalories, SEX } from '../lib/profile'
import { LEVELS, restSeconds, type Level } from '../lib/session'
import { usePlan } from '../store/plan'
import { useProfile } from '../store/profile'
import { useSettings } from '../store/settings'
import { useWeight } from '../store/weight'

const REST_CHOICES = [0, 30, 45, 60, 90]
const READY_CHOICES = [5, 10, 15]

export function SettingsScreen() {
  return (
    <>
      <ScreenHeader title="Tetapan" subtitle="Biodata, latihan, bunyi dan data anda" />
      <ProfileCard />
      <Heading>Sasaran</Heading>
      <GoalsCard />
      <Heading>Latihan</Heading>
      <TrainingCard />
      <Heading>Bunyi & suara</Heading>
      <SoundCard />
      <Heading>Data</Heading>
      <DataCard />
      <p className="mt-6 text-center text-xs text-muted">
        Versi {__APP_VERSION__}
        <br />
        Created by Poji
      </p>
    </>
  )
}

const Heading = ({ children }: { children: string }) => (
  <h2 className="mt-6 mb-2.5 font-display text-2xl leading-none font-bold uppercase">{children}</h2>
)

function ProfileCard() {
  const { name, sex, birthDate, heightCm } = useProfile()
  const kg = useWeight((s) => s.entries.at(-1)?.kg)
  const [open, setOpen] = useState(false)

  const age = birthDate ? ageOn(birthDate, dayKey()) : undefined
  const about = [sex && SEX[sex], age !== undefined && `${age} tahun`].filter(Boolean).join(' • ')
  const empty = !name && !about && !heightCm
  const adult = age === undefined || age >= ADULT_AGE
  const bmi = kg && heightCm && adult ? bodyMassIndex(kg, heightCm) : undefined
  const resting =
    sex && kg && heightCm && age !== undefined && adult
      ? restingCalories(sex, kg, heightCm, age)
      : undefined

  return (
    <Card>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="-m-2 flex w-[calc(100%+16px)] cursor-pointer items-center gap-3.5 rounded-control p-2 text-left active:bg-track"
      >
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent-soft font-display text-3xl font-bold text-accent uppercase"
        >
          {name ? [...name][0] : <UserRound size={26} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-2xl leading-tight font-bold">
            {name || (empty ? 'Isi biodata anda' : 'Biodata')}
          </span>
          <span className="block text-[13px] text-muted">
            {about || (empty ? 'Nama, umur, tinggi dan berat' : 'Tekan untuk melengkapkan')}
          </span>
        </span>
        <span className="sr-only">Ubah biodata</span>
        <Pencil size={18} className="shrink-0 text-muted" aria-hidden />
      </button>

      <dl className="mt-4 grid grid-cols-2 gap-2.5">
        <Stat title="Tinggi" value={heightCm ? `${heightCm} cm` : undefined} />
        <Stat title="Berat" value={kg && `${kg.toFixed(1)} kg`} />
        <Stat title="BMI" value={bmi?.toFixed(1)} note={bmi && bmiLabel(bmi)} />
        <Stat title="Kalori rehat" value={resting && `${Math.round(resting)} kal`} note="sehari" />
      </dl>
      {(bmi || resting) && (
        <p className="mt-3 text-xs text-muted">
          BMI dan kalori rehat ialah anggaran untuk orang dewasa, bukan nasihat perubatan.
        </p>
      )}
      {open && <ProfileSheet onClose={() => setOpen(false)} />}
    </Card>
  )
}

type StatProps = { title: string; value?: string | 0 | ''; note?: string | 0 }

function Stat({ title, value, note }: StatProps) {
  return (
    <div className="rounded-control bg-nav px-3 py-2.5">
      <dt className="text-xs text-muted">{title}</dt>
      <dd className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
        <span className="font-display text-xl leading-tight font-bold">{value || '–'}</span>
        {value && note && <span className="text-xs text-muted">{note}</span>}
      </dd>
    </div>
  )
}

function GoalsCard() {
  const goal = useSettings((s) => s.goalMinutes)
  const target = useProfile((s) => s.targetKg)
  const [open, setOpen] = useState<'minutes' | 'weight'>()
  const close = () => setOpen(undefined)

  return (
    <Card className="!py-1.5">
      <Row label="Minit latihan sehari" value={`${goal} min`} onClick={() => setOpen('minutes')} />
      <div className="border-t border-line" />
      <Row
        label="Sasaran berat"
        value={target ? `${target.toFixed(1)} kg` : 'Belum ditetapkan'}
        onClick={() => setOpen('weight')}
      />
      {open === 'minutes' && <GoalSheet onClose={close} />}
      {open === 'weight' && <TargetWeightSheet onClose={close} />}
    </Card>
  )
}

function Row({ label, value, onClick }: { label: string; value: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-mx-2 flex min-h-12 w-[calc(100%+16px)] cursor-pointer items-center gap-2 rounded-control px-2 text-left text-sm active:bg-track"
    >
      <span className="flex-1 font-medium">{label}</span>
      <span className="text-muted">{value}</span>
      <ChevronRight size={18} className="-mr-1 text-muted" aria-hidden />
    </button>
  )
}

function TrainingCard() {
  const { level, setLevel } = usePlan()
  const settings = useSettings()

  return (
    <Card className="space-y-4">
      <Choice label="Level" hint="Level lebih tinggi: lebih banyak set dan ulangan.">
        <SegmentedControl
          legend="Level"
          value={String(level)}
          onChange={(value) => setLevel(Number(value) as Level)}
          options={LEVELS.map((l) => ({ value: String(l), label: String(l) }))}
        />
      </Choice>
      <Choice
        label="Rehat antara set (saat)"
        hint={`Auto mengikut level: ${restSeconds(level)} saat.`}
      >
        <SegmentedControl
          legend="Rehat antara set"
          value={String(settings.restSeconds)}
          onChange={(value) => settings.setRestSeconds(Number(value))}
          options={REST_CHOICES.map((s) => ({ value: String(s), label: s ? String(s) : 'Auto' }))}
        />
      </Choice>
      <Choice label="Masa bersedia (saat)" hint="Kiraan detik sebelum set pertama bermula.">
        <SegmentedControl
          legend="Masa bersedia"
          value={String(settings.readySeconds)}
          onChange={(value) => settings.setReadySeconds(Number(value))}
          options={READY_CHOICES.map((s) => ({ value: String(s), label: String(s) }))}
        />
      </Choice>
    </Card>
  )
}

function Choice({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium" aria-hidden>
        {label}
      </p>
      {children}
      <p className="mt-1.5 text-[13px] text-muted">{hint}</p>
    </div>
  )
}

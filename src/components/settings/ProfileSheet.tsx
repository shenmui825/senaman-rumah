import { useState, type ComponentProps, type FormEvent } from 'react'
import { dayKey } from '../../lib/dates'
import { ageOn, SEX, type Sex } from '../../lib/profile'
import { useProfile } from '../../store/profile'
import { useWeight } from '../../store/weight'
import { Button } from '../Button'
import { parseNumber } from '../progress/NumberField'
import { SegmentedControl } from '../SegmentedControl'
import { Sheet } from '../Sheet'

const HEIGHT = { min: 100, max: 230 }
const WEIGHT = { min: 25, max: 300 }
const AGE = { min: 5, max: 110 }

export function ProfileSheet({ onClose }: { onClose: () => void }) {
  const profile = useProfile()
  const { entries, log } = useWeight()
  const savedKg = entries.at(-1)?.kg
  const [name, setName] = useState(profile.name)
  const [sex, setSex] = useState(profile.sex)
  const [birthDate, setBirthDate] = useState(profile.birthDate)
  const [height, setHeight] = useState(profile.heightCm ? String(profile.heightCm) : '')
  const [weight, setWeight] = useState(savedKg?.toFixed(1) ?? '')
  const [error, setError] = useState('')
  const today = dayKey()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const heightCm = height.trim() ? Math.round(parseNumber(height)) : 0
    const kg = weight.trim() ? Math.round(parseNumber(weight) * 10) / 10 : undefined
    const age = birthDate ? ageOn(birthDate, today) : undefined

    if (age !== undefined && !(age >= AGE.min && age <= AGE.max))
      return setError('Semak semula tarikh lahir anda.')
    if (heightCm !== 0 && !(heightCm >= HEIGHT.min && heightCm <= HEIGHT.max))
      return setError(`Masukkan tinggi antara ${HEIGHT.min} dan ${HEIGHT.max} cm.`)
    if (kg !== undefined && !(kg >= WEIGHT.min && kg <= WEIGHT.max))
      return setError(`Masukkan berat antara ${WEIGHT.min} dan ${WEIGHT.max} kg.`)

    profile.save({ name: name.trim(), sex, birthDate, heightCm })
    // Only a new weight goes in the log, so saving a name does not add one for today.
    if (kg !== undefined && kg !== savedKg) log(today, kg)
    onClose()
  }

  return (
    <Sheet title="Biodata" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-3.5">
        <Field
          label="Nama"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="given-name"
          maxLength={40}
        />
        <div>
          <p className="mb-1.5 text-[13px] text-muted" aria-hidden>
            Jantina
          </p>
          <SegmentedControl<Sex | ''>
            legend="Jantina"
            value={sex}
            onChange={setSex}
            options={(['male', 'female'] as const).map((s) => ({ value: s, label: SEX[s] }))}
          />
        </div>
        <Field
          label="Tarikh lahir"
          type="date"
          value={birthDate}
          max={today}
          onChange={(e) => setBirthDate(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Tinggi (cm)"
            inputMode="numeric"
            autoComplete="off"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
          />
          <Field
            label="Berat (kg)"
            inputMode="decimal"
            autoComplete="off"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </div>
        <p className="text-[13px] text-muted">
          Semua ruangan boleh dibiarkan kosong. Berat baharu dicatat untuk hari ini.
        </p>
        <p role="alert" className="text-sm text-muscle empty:hidden">
          {error}
        </p>
        <Button type="submit" className="h-12 w-full">
          Simpan
        </Button>
      </form>
    </Sheet>
  )
}

function Field({ label, ...input }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className="block min-w-0 text-[13px] text-muted">
      {label}
      <input
        {...input}
        className="mt-1.5 block h-12 w-full min-w-0 rounded-control border border-line bg-bg px-3 text-base text-ink outline-none focus:border-accent"
      />
    </label>
  )
}

import { useState, type FormEvent } from 'react'
import { dayKey } from '../../lib/dates'
import { DEFAULT_WEIGHT_KG } from '../../lib/session'
import { useWeight } from '../../store/weight'
import { Button } from '../Button'
import { Sheet } from '../Sheet'
import { NumberField, parseNumber } from './NumberField'

const MIN = 25
const MAX = 300

export function WeightSheet({ onClose }: { onClose: () => void }) {
  const { entries, log, remove } = useWeight()
  const today = dayKey()
  const [date, setDate] = useState(today)
  const [text, setText] = useState((entries.at(-1)?.kg ?? DEFAULT_WEIGHT_KG).toFixed(1))
  const [error, setError] = useState('')
  const exists = entries.some((e) => e.date === date)

  const chooseDate = (value: string) => {
    setDate(value)
    const entry = entries.find((e) => e.date === value)
    if (entry) setText(entry.kg.toFixed(1))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const kg = Math.round(parseNumber(text) * 10) / 10
    if (!(kg >= MIN && kg <= MAX)) return setError(`Masukkan berat antara ${MIN} dan ${MAX} kg.`)
    if (!date || date > today) return setError('Pilih tarikh hari ini atau sebelumnya.')
    log(date, kg)
    onClose()
  }

  return (
    <Sheet title="Catat berat" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <NumberField
          label="berat badan"
          unit="kg"
          value={text}
          onChange={setText}
          step={0.1}
          min={MIN}
          max={MAX}
          decimals={1}
        />
        <label className="mt-4 flex min-h-touch items-center justify-between gap-3 text-sm">
          Tarikh
          <input
            type="date"
            value={date}
            max={today}
            onChange={(e) => chooseDate(e.target.value)}
            className="min-h-touch rounded-control border border-line bg-bg px-3 text-base"
          />
        </label>
        <p role="alert" className="mt-3 text-sm text-muscle empty:hidden">
          {error}
        </p>
        <Button type="submit" className="mt-4 h-12 w-full">
          {exists ? 'Kemas kini' : 'Simpan'}
        </Button>
        {exists && (
          <Button
            variant="outline"
            className="mt-2.5 w-full"
            onClick={() => {
              remove(date)
              onClose()
            }}
          >
            Padam catatan ini
          </Button>
        )}
      </form>
    </Sheet>
  )
}

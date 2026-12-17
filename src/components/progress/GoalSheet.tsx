import { useState, type FormEvent } from 'react'
import { useSettings } from '../../store/settings'
import { Button } from '../Button'
import { Sheet } from '../Sheet'
import { NumberField, parseNumber } from './NumberField'

const MIN = 5
const MAX = 240

export function GoalSheet({ onClose }: { onClose: () => void }) {
  const { goalMinutes, setGoalMinutes } = useSettings()
  const [text, setText] = useState(String(goalMinutes))
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const minutes = Math.round(parseNumber(text))
    if (!(minutes >= MIN && minutes <= MAX))
      return setError(`Masukkan sasaran antara ${MIN} dan ${MAX} minit.`)
    setGoalMinutes(minutes)
    onClose()
  }

  return (
    <Sheet title="Sasaran harian" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <NumberField
          label="sasaran"
          unit="min"
          value={text}
          onChange={setText}
          step={5}
          min={MIN}
          max={MAX}
        />
        <p role="alert" className="mt-3 text-sm text-muscle empty:hidden">
          {error}
        </p>
        <Button type="submit" className="mt-5 h-12 w-full">
          Simpan
        </Button>
      </form>
    </Sheet>
  )
}

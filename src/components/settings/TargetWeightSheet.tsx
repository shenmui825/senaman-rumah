import { useState, type FormEvent } from 'react'
import { useProfile } from '../../store/profile'
import { useWeightKg } from '../../store/weight'
import { Button } from '../Button'
import { NumberField, parseNumber } from '../progress/NumberField'
import { Sheet } from '../Sheet'

const MIN = 25
const MAX = 300

export function TargetWeightSheet({ onClose }: { onClose: () => void }) {
  const { targetKg, save } = useProfile()
  const kg = useWeightKg()
  const [text, setText] = useState((targetKg || kg).toFixed(1))
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const target = Math.round(parseNumber(text) * 10) / 10
    if (!(target >= MIN && target <= MAX))
      return setError(`Masukkan berat antara ${MIN} dan ${MAX} kg.`)
    save({ targetKg: target })
    onClose()
  }

  return (
    <Sheet title="Sasaran berat" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <NumberField
          label="sasaran berat"
          unit="kg"
          value={text}
          onChange={setText}
          step={0.5}
          min={MIN}
          max={MAX}
          decimals={1}
        />
        <p role="alert" className="mt-3 text-sm text-muscle empty:hidden">
          {error}
        </p>
        <Button type="submit" className="mt-5 h-12 w-full">
          Simpan
        </Button>
        {targetKg > 0 && (
          <Button
            variant="outline"
            className="mt-2.5 w-full"
            onClick={() => {
              save({ targetKg: 0 })
              onClose()
            }}
          >
            Buang sasaran
          </Button>
        )}
      </form>
    </Sheet>
  )
}

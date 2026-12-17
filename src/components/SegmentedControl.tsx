import { useId, type ReactNode } from 'react'

type Option<T extends string> = { value: T; label: ReactNode }

type Props<T extends string> = {
  legend: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
}

/** Native radio inputs styled as a pill switch, so arrow keys work for free. */
export function SegmentedControl<T extends string>({ legend, options, value, onChange }: Props<T>) {
  const name = useId()
  return (
    <fieldset className="flex rounded-card bg-nav p-1">
      <legend className="sr-only">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="relative flex h-touch flex-1 cursor-pointer items-center justify-center gap-2 rounded-control font-medium text-muted transition-colors has-checked:bg-accent has-checked:font-semibold has-checked:text-accent-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            name={name}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  )
}

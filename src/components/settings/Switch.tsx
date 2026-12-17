import { useId } from 'react'

type Props = { label: string; hint?: string; on: boolean; onChange: (on: boolean) => void }

/** A whole-row on/off switch. */
export function Switch({ label, hint, on, onChange }: Props) {
  const id = useId()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={id}
      aria-describedby={hint && `${id}-hint`}
      onClick={() => onChange(!on)}
      className="flex min-h-touch w-full cursor-pointer items-center gap-3 py-2 text-left"
    >
      <span className="flex-1">
        <span id={id} className="block text-sm font-medium">
          {label}
        </span>
        {hint && (
          <span id={`${id}-hint`} className="mt-0.5 block text-[13px] text-muted">
            {hint}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${on ? 'bg-accent' : 'bg-track'}`}
      >
        <span
          className={`size-5 rounded-full transition-transform ${on ? 'translate-x-5 bg-accent-ink' : 'bg-muted'}`}
        />
      </span>
    </button>
  )
}

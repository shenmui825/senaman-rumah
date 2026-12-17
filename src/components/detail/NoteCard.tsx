import { CirclePlus, Pencil, SquarePen } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { usePersonal } from '../../store/personal'
import { Button } from '../Button'
import { Sheet } from '../Sheet'

const MAX_LENGTH = 500

export function NoteCard({ id }: { id: string }) {
  const note = usePersonal((s) => s.notes[id])
  const [open, setOpen] = useState(false)
  const Action = note ? Pencil : CirclePlus

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={note ? `Nota latihan: ${note}. Ubah` : 'Tambah nota latihan'}
        className="flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-card border border-line bg-card px-4 py-3 text-left active:bg-track"
      >
        <SquarePen size={20} className="shrink-0 text-accent" aria-hidden />
        <span
          className={`min-w-0 flex-1 text-sm break-words whitespace-pre-line ${note ? '' : 'text-muted'}`}
        >
          {note ?? 'Tambah nota latihan…'}
        </span>
        <Action size={20} className="shrink-0 text-accent" aria-hidden />
      </button>
      {open && <NoteSheet id={id} note={note} onClose={() => setOpen(false)} />}
    </>
  )
}

function NoteSheet({ id, note = '', onClose }: { id: string; note?: string; onClose: () => void }) {
  const setNote = usePersonal((s) => s.setNote)
  const [text, setText] = useState(note)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setNote(id, text)
    onClose()
  }

  return (
    <Sheet title="Nota latihan" onClose={onClose}>
      <form onSubmit={submit}>
        <textarea
          autoFocus
          aria-label="Nota latihan"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_LENGTH}
          rows={4}
          placeholder="Contoh: guna dumbbell 5 kg, jaga lutut kiri"
          className="block w-full resize-none rounded-control border border-line bg-bg p-3 text-base outline-none placeholder:text-muted focus:border-accent"
        />
        <Button type="submit" className="mt-4 h-12 w-full">
          Simpan
        </Button>
        {note && (
          <Button
            variant="outline"
            className="mt-2.5 w-full"
            onClick={() => {
              setNote(id, '')
              onClose()
            }}
          >
            Padam nota
          </Button>
        )}
      </form>
    </Sheet>
  )
}

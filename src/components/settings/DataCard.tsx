import { Download, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Backup } from '../../lib/backup'
import { shortDate } from '../../lib/dates'
import { deleteEverything, exportBackup, readBackup, restoreBackup } from '../../store/backup'
import { Button } from '../Button'
import { Card } from '../Card'
import { Sheet } from '../Sheet'

export function DataCard() {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const [backup, setBackup] = useState<Backup>()
  const [deleting, setDeleting] = useState(false)

  const choose = async (file?: File) => {
    if (!file) return
    const read = readBackup(await file.text().catch(() => ''))
    setError(read ? '' : 'Fail ini bukan sandaran Senaman Rumah yang sah.')
    setBackup(read)
  }

  return (
    <Card>
      <p className="text-sm">
        Biodata, berat dan rekod latihan anda disimpan dalam peranti ini sahaja. Buat sandaran
        sebelum menukar telefon.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Button variant="outline" onClick={() => void exportBackup()}>
          <Download size={18} className="text-accent" aria-hidden />
          Sandarkan
        </Button>
        <Button variant="outline" onClick={() => input.current!.click()}>
          <Upload size={18} className="text-accent" aria-hidden />
          Pulihkan
        </Button>
      </div>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          void choose(e.target.files?.[0])
          e.target.value = '' // so the same file can be chosen again
        }}
      />
      <p role="alert" className="mt-3 text-sm text-muscle empty:hidden">
        {error}
      </p>
      <Button variant="outline" className="mt-2.5 w-full text-muscle" onClick={() => setDeleting(true)}>
        <Trash2 size={18} aria-hidden />
        Padam semua data
      </Button>

      {backup && (
        <Sheet title="Pulihkan data?" onClose={() => setBackup(undefined)}>
          <p className="text-sm">
            Data dari sandaran {shortDate(backup.date)} {backup.date.slice(0, 4)} akan menggantikan
            semua data yang ada sekarang.
          </p>
          <Button className="mt-5 h-12 w-full" onClick={() => restoreBackup(backup)}>
            Pulihkan
          </Button>
          <Button variant="outline" className="mt-2.5 w-full" onClick={() => setBackup(undefined)}>
            Batal
          </Button>
        </Sheet>
      )}
      {deleting && (
        <Sheet title="Padam semua data?" onClose={() => setDeleting(false)}>
          <p className="text-sm">
            Biodata, berat, rekod latihan, pelan, nota dan tetapan akan dipadam. Tindakan ini tidak
            boleh dibatalkan.
          </p>
          <Button className="mt-5 h-12 w-full" onClick={() => setDeleting(false)}>
            Jangan padam
          </Button>
          <Button variant="outline" className="mt-2.5 w-full text-muscle" onClick={deleteEverything}>
            Padam semua
          </Button>
        </Sheet>
      )}
    </Card>
  )
}

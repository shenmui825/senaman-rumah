import { RefreshCw, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

/** How often an open app looks for a new version. */
const CHECK_EVERY_MS = 30 * 60 * 1000

/** The new version's number, from version.json on the site. */
async function latestVersion() {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}version.json`, { cache: 'no-store' })
    const { version } = (await response.json()) as { version?: string }
    return version
  } catch {
    return undefined
  }
}

/** Shows "Versi baru tersedia" at the top of the screen when a new version has been downloaded. */
export function UpdateNotice() {
  const [version, setVersion] = useState<string>()
  const [closed, setClosed] = useState(false)
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return
      const check = () => {
        if (navigator.onLine) void registration.update()
      }
      setInterval(check, CHECK_EVERY_MS)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check()
      })
    },
  })

  useEffect(() => {
    if (needRefresh) void latestVersion().then(setVersion)
  }, [needRefresh])

  if (!needRefresh || closed) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 px-gutter pt-[calc(env(safe-area-inset-top)+8px)]">
      <div
        role="status"
        className="pointer-events-auto mx-auto flex max-w-lg items-center gap-2 rounded-card border border-accent/40 bg-card py-1.5 pr-1.5 pl-4 shadow-lg shadow-black/40"
      >
        <RefreshCw size={18} className="shrink-0 text-accent" aria-hidden />
        <p className="min-w-0 flex-1 text-sm leading-tight">
          <span className="font-semibold">Versi baru tersedia</span>
          {version && <span className="block text-xs text-muted">Versi {version}</span>}
        </p>
        <button
          type="button"
          onClick={() => void updateServiceWorker(true)}
          className="min-h-11 shrink-0 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink active:scale-[0.97]"
        >
          Kemas kini
        </button>
        <button
          type="button"
          aria-label="Tutup"
          onClick={() => setClosed(true)}
          className="grid size-11 shrink-0 place-items-center rounded-full text-muted active:bg-track"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
    </div>
  )
}

import { useLayoutEffect } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router'
import { BottomNav } from './BottomNav'

/** Scroll position of each history entry. */
const positions = new Map<string, number>()

export function TabLayout() {
  const { key } = useLocation()
  const goingBack = useNavigationType() === 'POP'

  useLayoutEffect(() => {
    window.scrollTo(0, (goingBack && positions.get(key)) || 0)
    const save = () => positions.set(key, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [key, goingBack])

  return (
    <>
      <main className="pt-safe pb-tab-bar mx-auto min-h-dvh max-w-lg px-gutter">
        <Outlet />
      </main>
      <BottomNav />
    </>
  )
}

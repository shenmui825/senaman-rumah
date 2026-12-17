import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { BottomNav } from './BottomNav'

export function TabLayout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <main className="pt-safe pb-tab-bar mx-auto min-h-dvh max-w-lg px-gutter">
        <Outlet />
      </main>
      <BottomNav />
    </>
  )
}

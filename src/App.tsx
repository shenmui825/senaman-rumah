import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { TabLayout } from './components/TabLayout'
import { FocusScreen } from './screens/FocusScreen'
import { PlanScreen } from './screens/PlanScreen'
import { ProgressScreen } from './screens/ProgressScreen'
import { SessionScreen } from './screens/SessionScreen'

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<TabLayout />}>
          <Route path="/latihan" element={<FocusScreen />} />
          <Route path="/pelan" element={<PlanScreen />} />
          <Route path="/progress" element={<ProgressScreen />} />
        </Route>
        <Route path="/sesi/:key" element={<SessionScreen />} />
        <Route path="*" element={<Navigate to="/latihan" replace />} />
      </Routes>
    </HashRouter>
  )
}

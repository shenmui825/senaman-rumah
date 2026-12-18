import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { loadVoice } from './lib/recorded'
import { useSettings } from './store/settings'
import { TabLayout } from './components/TabLayout'
import { UpdateNotice } from './components/UpdateNotice'
import { ExerciseScreen } from './screens/ExerciseScreen'
import { FocusScreen } from './screens/FocusScreen'
import { LibraryScreen } from './screens/LibraryScreen'
import { PlanScreen } from './screens/PlanScreen'
import { ProgressScreen } from './screens/ProgressScreen'
import { SessionScreen } from './screens/SessionScreen'
import { SettingsScreen } from './screens/SettingsScreen'

export function App() {
  const wantsRecording = useSettings((s) => s.voice && !s.muted && s.voiceSource === 'recorded')

  // The recordings take a while to download the first time, so start as the app opens, not at the first line.
  useEffect(() => {
    if (wantsRecording) void loadVoice()
  }, [wantsRecording])

  return (
    <HashRouter>
      <UpdateNotice />
      <Routes>
        <Route element={<TabLayout />}>
          <Route path="/latihan" element={<FocusScreen />} />
          <Route path="/latihan/senarai" element={<LibraryScreen />} />
          <Route path="/latihan/senaman/:id" element={<ExerciseScreen />} />
          <Route path="/pelan" element={<PlanScreen />} />
          <Route path="/progress" element={<ProgressScreen />} />
          <Route path="/tetapan" element={<SettingsScreen />} />
        </Route>
        <Route path="/sesi/:key" element={<SessionScreen />} />
        <Route path="*" element={<Navigate to="/latihan" replace />} />
      </Routes>
    </HashRouter>
  )
}

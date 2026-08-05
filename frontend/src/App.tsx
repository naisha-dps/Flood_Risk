import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { AppShell } from '@/components/layout/AppShell'
import { LoadingState } from '@/components/ui/StateViews'

const GlobeIntroRoute = lazy(() => import('@/routes/GlobeIntroRoute').then((m) => ({ default: m.GlobeIntroRoute })))
const DashboardRoute = lazy(() => import('@/routes/DashboardRoute').then((m) => ({ default: m.DashboardRoute })))
const AgentMonitorRoute = lazy(() =>
  import('@/routes/AgentMonitorRoute').then((m) => ({ default: m.AgentMonitorRoute })),
)
const AllocationRoute = lazy(() => import('@/routes/AllocationRoute').then((m) => ({ default: m.AllocationRoute })))

function RouteFallback() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-base-900">
      <LoadingState label="Loading…" />
    </div>
  )
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<GlobeIntroRoute />} />
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardRoute />} />
              <Route path="/agent" element={<AgentMonitorRoute />} />
              <Route path="/allocation" element={<AllocationRoute />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App

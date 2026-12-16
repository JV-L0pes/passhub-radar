import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { NotFoundPage } from '@/pages/not-found/ui/NotFoundPage'
import { AppShell } from './layout/AppShell'

const RadarDashboardPage = lazy(() =>
  import('@/pages/radar-dashboard/ui/RadarDashboardPage').then((module) => ({
    default: module.RadarDashboardPage,
  })),
)

const TripDetailPage = lazy(() =>
  import('@/pages/trip-detail/ui/TripDetailPage').then((module) => ({
    default: module.TripDetailPage,
  })),
)

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Suspense fallback={<div className="min-h-[60vh]" aria-hidden="true" />}>
          <Routes>
            <Route path="/" element={<RadarDashboardPage />} />
            <Route path="/viagens/:tripId" element={<TripDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AppShell>
    </BrowserRouter>
  )
}

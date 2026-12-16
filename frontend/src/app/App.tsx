import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { NotFoundPage } from '@/pages/not-found/ui/NotFoundPage'
import { AppShell } from './layout/AppShell'

const RadarDashboardPage = lazy(() =>
  import('@/pages/radar-dashboard/ui/RadarDashboardPage').then((module) => ({
    default: module.RadarDashboardPage,
  })),
)

const RouteDetailPage = lazy(() =>
  import('@/pages/route-detail/ui/RouteDetailPage').then((module) => ({
    default: module.RouteDetailPage,
  })),
)

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Suspense fallback={<div className="min-h-[60vh]" aria-hidden="true" />}>
          <Routes>
            <Route path="/" element={<RadarDashboardPage />} />
            <Route path="/rotas/:routeId" element={<RouteDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AppShell>
    </BrowserRouter>
  )
}

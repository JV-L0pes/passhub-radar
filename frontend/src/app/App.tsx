import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { NotFoundPage } from '@/pages/not-found/ui/NotFoundPage'
import { RadarDashboardPage } from '@/pages/radar-dashboard/ui/RadarDashboardPage'
import { TripDetailPage } from '@/pages/trip-detail/ui/TripDetailPage'
import { AppShell } from './layout/AppShell'

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<RadarDashboardPage />} />
          <Route path="/viagens/:tripId" element={<TripDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}

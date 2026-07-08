import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';

import { LoginPage } from './pages/auth/LoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { GameMastersPage } from './pages/admin/GameMastersPage';
import { CafeOwnersPage } from './pages/admin/CafeOwnersPage';
import { DutiesPage } from './pages/admin/DutiesPage';
import { DutyCalendarPage } from './pages/admin/DutyCalendarPage';
import { TablesPage } from './pages/admin/TablesPage';
import { BoardGamesPage } from './pages/admin/BoardGamesPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { ShiftLogsPage } from './pages/admin/ShiftLogsPage';
import { SettingsPage } from './pages/admin/SettingsPage';
import { EventsListPage } from './pages/admin/EventsListPage';
import { EventFormPage } from './pages/admin/EventFormPage';
import { EventDetailsPage } from './pages/events/EventDetailsPage';
import { GmDashboardPage } from './pages/gm/GmDashboardPage';
import { TodayDutyPage } from './pages/gm/TodayDutyPage';
import { DutyHistoryPage } from './pages/gm/DutyHistoryPage';
import { GmTablesPage } from './pages/gm/GmTablesPage';
import { GmEventsPage } from './pages/gm/GmEventsPage';
import { OwnerDashboardPage } from './pages/owner/OwnerDashboardPage';
import { OwnerTodayDutiesPage } from './pages/owner/OwnerTodayDutiesPage';
import { OwnerDailyReportPage } from './pages/owner/OwnerDailyReportPage';
import { OwnerMonthlyReportPage } from './pages/owner/OwnerMonthlyReportPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            {/* Admin routes */}
            <Route element={<ProtectedRoute requiredRole="admin" />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin/dashboard"       element={<AdminDashboardPage />} />
                <Route path="/admin/game-masters"    element={<GameMastersPage />} />
                <Route path="/admin/cafe-owners"     element={<CafeOwnersPage />} />
                <Route path="/admin/duties"          element={<DutiesPage />} />
                <Route path="/admin/duties/calendar" element={<DutyCalendarPage />} />
                <Route path="/admin/tables"          element={<TablesPage />} />
                <Route path="/admin/board-games"     element={<BoardGamesPage />} />
                <Route path="/admin/events"          element={<EventsListPage />} />
                <Route path="/admin/events/create"   element={<EventFormPage />} />
                <Route path="/admin/events/:id"      element={<EventDetailsPage mode="admin" />} />
                <Route path="/admin/events/:id/edit" element={<EventFormPage />} />
                <Route path="/admin/reports"         element={<ReportsPage />} />
                <Route path="/admin/shift-logs"      element={<ShiftLogsPage />} />
                <Route path="/admin/settings"        element={<SettingsPage />} />
              </Route>
            </Route>

            {/* Cafe Owner routes */}
            <Route element={<ProtectedRoute requiredRole="cafe_owner" />}>
              <Route element={<DashboardLayout />}>
                <Route path="/owner/dashboard"       element={<OwnerDashboardPage />} />
                <Route path="/owner/duties"          element={<OwnerTodayDutiesPage />} />
                <Route path="/owner/reports/daily"   element={<OwnerDailyReportPage />} />
                <Route path="/owner/reports/monthly" element={<OwnerMonthlyReportPage />} />
              </Route>
            </Route>

            {/* Game Master routes */}
            <Route element={<ProtectedRoute requiredRole="game_master" />}>
              <Route element={<DashboardLayout />}>
                <Route path="/gm/dashboard"  element={<GmDashboardPage />} />
                <Route path="/gm/today-duty" element={<TodayDutyPage />} />
                <Route path="/gm/history"    element={<DutyHistoryPage />} />
                <Route path="/gm/tables"     element={<GmTablesPage />} />
                <Route path="/gm/events"     element={<GmEventsPage />} />
                <Route path="/gm/events/:id" element={<EventDetailsPage mode="gm" />} />
              </Route>
            </Route>

            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

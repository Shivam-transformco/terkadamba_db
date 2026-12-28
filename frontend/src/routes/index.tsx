import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import LoginPage from '@/pages/LoginPage';
import PublicRegisterPage from '@/pages/PublicRegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import DevoteesPage from '@/pages/DevoteesPage';
import DevoteeDetailPage from '@/pages/DevoteeDetailPage';
import AddDevoteePage from '@/pages/AddDevoteePage';
import AIChatPage from '@/pages/AIChatPage';
import EventsPage from '@/pages/EventsPage';
import SettingsPage from '@/pages/SettingsPage';
import AuditLogsPage from '@/pages/AuditLogsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicRegisterPage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'devotees',
        element: <DevoteesPage />,
      },
      {
        path: 'devotees/new',
        element: (
          <ProtectedRoute requiredRole="admin">
            <AddDevoteePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'devotees/:id',
        element: <DevoteeDetailPage />,
      },
      {
        path: 'devotees/:id/edit',
        element: (
          <ProtectedRoute requiredRole="admin">
            <AddDevoteePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'events',
        element: <EventsPage />,
      },
      {
        path: 'ai-chat',
        element: <AIChatPage />,
      },
      {
        path: 'settings',
        element: (
          <ProtectedRoute requiredRole="super_admin">
            <SettingsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'audit-logs',
        element: (
          <ProtectedRoute requiredRole="super_admin">
            <AuditLogsPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);

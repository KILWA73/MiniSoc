import React from 'react'
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout'
import AuthGuard from './AuthGuard'
import DesktopSetupGuard from './DesktopSetupGuard'
import RoleGuard from './RoleGuard'
import { isDesktopApp } from '../lib/runtime'

const Dashboard = React.lazy(() => import('../pages/mvp/DashboardPage'))
const AIAnalyst = React.lazy(() => import('../pages/mvp/AIAnalystPage'))
const AlertsList = React.lazy(() => import('../pages/mvp/AlertsPage'))
const IncidentsPage = React.lazy(() => import('../pages/mvp/IncidentsPage'))
const UsersPage = React.lazy(() => import('../pages/mvp/UsersPage'))
const AdminPage = React.lazy(() => import('../pages/mvp/AdminPage'))
const DesktopSetupPage = React.lazy(() => import('../pages/DesktopSetupPage'))
import LoginPage from '../pages/LoginPage'

const RouteFallback = () => (
  <div className="flex items-center justify-center h-full text-[10px] font-mono text-brand-blue uppercase tracking-widest">
    Loading secure module...
  </div>
)

const AppRouter: React.FC = () => {
  const Router = isDesktopApp() ? HashRouter : BrowserRouter

  return (
    <Router>
      <Routes>
        <Route element={<DesktopSetupGuard />}>
          <Route path="/setup" element={<React.Suspense fallback={<RouteFallback />}><DesktopSetupPage /></React.Suspense>} />
          <Route path="/login" element={<LoginPage />} />
          
          <Route element={<AuthGuard />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<React.Suspense fallback={<RouteFallback />}><Dashboard /></React.Suspense>} />
              <Route path="/alerts" element={<React.Suspense fallback={<RouteFallback />}><AlertsList /></React.Suspense>} />
              <Route path="/incidents" element={<React.Suspense fallback={<RouteFallback />}><IncidentsPage /></React.Suspense>} />
              <Route element={<RoleGuard allowedRoles={['admin', 'analyst']} />}>
                <Route path="/ai" element={<React.Suspense fallback={<RouteFallback />}><AIAnalyst /></React.Suspense>} />
              </Route>
              
              {/* Admin-only Routes */}
              <Route element={<RoleGuard allowedRoles={['admin']} />}>
                <Route path="/users" element={<React.Suspense fallback={<RouteFallback />}><UsersPage /></React.Suspense>} />
                <Route path="/admin" element={<React.Suspense fallback={<RouteFallback />}><AdminPage /></React.Suspense>} />
              </Route>

              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>
        </Route>
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  )
}

export default AppRouter

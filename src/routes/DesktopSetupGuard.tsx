import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { loadDesktopSetupStatus } from '../lib/desktopConfig'
import { isDesktopApp } from '../lib/runtime'
import { useAuthStore } from '../store/useAuthStore'

const DesktopSetupGuard: React.FC = () => {
  const location = useLocation()
  const token = useAuthStore((state) => state.token)

  const setupQuery = useQuery({
    queryKey: ['desktop-setup-status'],
    queryFn: loadDesktopSetupStatus,
    enabled: isDesktopApp(),
    staleTime: 15_000,
  })

  if (!isDesktopApp()) {
    return <Outlet />
  }

  if (setupQuery.isLoading || !setupQuery.data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary text-[10px] font-mono uppercase tracking-[0.28em] text-brand-blue">
        Initializing secure desktop runtime...
      </div>
    )
  }

  if ((!setupQuery.data.available || !setupQuery.data.setup_completed) && location.pathname !== '/setup') {
    return <Navigate to="/setup" replace />
  }

  if (setupQuery.data.available && setupQuery.data.setup_completed && location.pathname === '/setup') {
    return <Navigate to={token ? '/dashboard' : '/login'} replace />
  }

  return <Outlet />
}

export default DesktopSetupGuard

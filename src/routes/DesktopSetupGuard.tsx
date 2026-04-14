import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { loadDesktopSetupStatus } from '../lib/desktopConfig'
import { queryKeys } from '../lib/queryKeys'
import { isDesktopApp } from '../lib/runtime'
import { useAuthStore } from '../store/useAuthStore'

const DesktopSetupGuard: React.FC = () => {
  const location = useLocation()
  const token = useAuthStore((state) => state.token)

  const setupQuery = useQuery({
    queryKey: queryKeys.desktop.setupStatus,
    queryFn: loadDesktopSetupStatus,
    enabled: isDesktopApp(),
    staleTime: 15_000,
  })

  if (!isDesktopApp()) {
    return <Outlet />
  }

  if (setupQuery.isLoading || !setupQuery.data) {
    return (
    <div className="flex min-h-screen items-center justify-center bg-bg-primary text-sm font-medium text-brand-blue">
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

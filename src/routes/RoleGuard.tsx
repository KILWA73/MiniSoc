import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'

interface RoleGuardProps {
  allowedRoles: ('admin' | 'analyst' | 'viewer')[]
}

const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated, hasHydrated } = useAuthStore()

  if (!hasHydrated) {
    return null
  }

  // If unauthenticated, let AuthGuard handle it by redirecting to login, 
  // but if it's rendered by itself without AuthGuard, redirect to login.
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  // If user has insufficient permissions based on roles
  if (!allowedRoles.includes(user.role)) {
    // Navigate them back to a safe spot, or display an "access denied" page
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export default RoleGuard

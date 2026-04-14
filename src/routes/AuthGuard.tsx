import React, { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { isAccessTokenExpired } from '../lib/jwt'
import { clearAuthSession } from '../services/authState'
import { useAuthStore } from '../store/useAuthStore'

interface AuthGuardProps {
  allowedRoles?: string[]
}

const AuthGuard: React.FC<AuthGuardProps> = ({ allowedRoles }) => {
  const { token, user, isAuthenticated, hasHydrated } = useAuthStore()
  const tokenExpired = Boolean(token && isAccessTokenExpired(token))

  useEffect(() => {
    if (hasHydrated && tokenExpired) {
      clearAuthSession({ redirect: false })
    }
  }, [hasHydrated, tokenExpired])

  if (!hasHydrated) {
    return null
  }

  if (!isAuthenticated || !token || tokenExpired) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export default AuthGuard

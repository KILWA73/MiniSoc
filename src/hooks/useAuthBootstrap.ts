import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'

import { isAccessTokenExpired } from '../lib/jwt'
import { api } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'
import type { AuthUser } from '../types/api'

export function useAuthBootstrap() {
  const token = useAuthStore((state) => state.token)
  const hasHydrated = useAuthStore((state) => state.hasHydrated)
  const setUser = useAuthStore((state) => state.setUser)
  const logout = useAuthStore((state) => state.logout)
  const tokenExpired = Boolean(token && isAccessTokenExpired(token))

  useEffect(() => {
    if (hasHydrated && tokenExpired) {
      logout()
    }
  }, [hasHydrated, logout, tokenExpired])

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const response = await api.get<AuthUser>('/auth/me')
      return response.data
    },
    enabled: hasHydrated && Boolean(token) && !tokenExpired,
    retry: false,
    staleTime: 60_000,
  })

  useEffect(() => {
    if (meQuery.data) {
      setUser(meQuery.data)
    }
  }, [meQuery.data, setUser])

  useEffect(() => {
    if (meQuery.isError && token) {
      logout()
    }
  }, [logout, meQuery.isError, token])

  return {
    isBootstrapping: hasHydrated && Boolean(token) && !tokenExpired && meQuery.isLoading,
  }
}

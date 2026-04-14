import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'

import { isAccessTokenExpired } from '../lib/jwt'
import { queryKeys } from '../lib/queryKeys'
import { api } from '../services/api'
import { clearAuthSession } from '../services/authState'
import { useAuthStore } from '../store/useAuthStore'
import type { AuthUser } from '../types/api'

export function useCurrentSession() {
  const token = useAuthStore((state) => state.token)
  const hasHydrated = useAuthStore((state) => state.hasHydrated)
  const setUser = useAuthStore((state) => state.setUser)
  const tokenExpired = Boolean(token && isAccessTokenExpired(token))

  useEffect(() => {
    if (hasHydrated && tokenExpired) {
      clearAuthSession({ redirect: false })
    }
  }, [hasHydrated, tokenExpired])

  const meQuery = useQuery({
    queryKey: queryKeys.auth.me,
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
    const status = (meQuery.error as any)?.response?.status
    if (token && meQuery.isError && (status === 401 || status === 403)) {
      clearAuthSession({ redirect: false })
    }
  }, [meQuery.error, meQuery.isError, token])

  return {
    hasHydrated,
    token,
    tokenExpired,
    meQuery,
    isBootstrapping: hasHydrated && Boolean(token) && !tokenExpired && meQuery.isLoading,
  }
}

import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../lib/queryKeys'
import { api } from '../services/api'
import type { Alert } from '../types/api'

export function useUnreadAlerts() {
  const query = useQuery({
    queryKey: queryKeys.alerts.unread,
    queryFn: async () => {
      const response = await api.get<Alert[]>('/alerts/', { params: { status: 'new' } })
      return response.data
    },
    refetchInterval: 10_000,
  })

  return {
    ...query,
    unreadAlerts: query.data ?? [],
    unreadCount: (query.data ?? []).length,
  }
}

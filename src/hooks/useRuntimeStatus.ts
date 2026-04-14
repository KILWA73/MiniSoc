import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../lib/queryKeys'
import { api } from '../services/api'
import type { RuntimeStatus } from '../types/api'

export function useRuntimeStatus() {
  return useQuery({
    queryKey: queryKeys.runtime.status,
    queryFn: async () => {
      const response = await api.get<RuntimeStatus>('/runtime/status')
      return response.data
    },
    staleTime: 30_000,
    refetchInterval: 30_000,
  })
}

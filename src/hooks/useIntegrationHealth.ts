import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '../lib/queryKeys'
import { api } from '../services/api'
import type { IntegrationConfigSummary } from '../types/api'

export function useIntegrationHealth() {
  return useQuery({
    queryKey: queryKeys.admin.integrations,
    queryFn: async () => {
      const response = await api.get<IntegrationConfigSummary[]>('/admin/integrations')
      return response.data
    },
    staleTime: 20_000,
  })
}

import type { QueryClient } from '@tanstack/react-query'

import { queryKeys } from './queryKeys'

export async function invalidateAlertsState(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.alerts.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.alerts.unread }),
    queryClient.invalidateQueries({ queryKey: queryKeys.alerts.dashboardHighlights }),
  ])
}

export async function invalidateIncidentsState(queryClient: QueryClient) {
  await queryClient.invalidateQueries({ queryKey: queryKeys.incidents.all })
}

export async function invalidateDashboardState(queryClient: QueryClient) {
  await queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
}

export async function invalidateRuntimeAdminState(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.runtime.status }),
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.modules }),
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.desktopConfig }),
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.integrations }),
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.auditLogs }),
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.users }),
  ])
}

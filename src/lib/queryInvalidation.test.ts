import { describe, expect, it, vi } from 'vitest'

import {
  invalidateAlertsState,
  invalidateDashboardState,
  invalidateIncidentsState,
  invalidateRuntimeAdminState,
} from './queryInvalidation'
import { queryKeys } from './queryKeys'

function buildQueryClientMock() {
  return {
    invalidateQueries: vi.fn().mockResolvedValue(undefined),
  }
}

describe('queryInvalidation helpers', () => {
  it('invalidates alerts-related state with shared keys', async () => {
    const queryClient = buildQueryClientMock()
    await invalidateAlertsState(queryClient as any)

    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.alerts.all })
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.alerts.unread })
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.alerts.dashboardHighlights })
  })

  it('invalidates incidents and dashboard state', async () => {
    const queryClient = buildQueryClientMock()
    await invalidateIncidentsState(queryClient as any)
    await invalidateDashboardState(queryClient as any)

    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.incidents.all })
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.dashboard.all })
  })

  it('invalidates runtime-admin surfaces with one helper', async () => {
    const queryClient = buildQueryClientMock()
    await invalidateRuntimeAdminState(queryClient as any)

    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.runtime.status })
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.admin.modules })
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.admin.desktopConfig })
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.admin.integrations })
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.admin.auditLogs })
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.admin.users })
  })
})

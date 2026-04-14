import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import IntegrationControlPlane from './IntegrationControlPlane'
import { useIntegrationHealth } from '../../hooks/useIntegrationHealth'
import type { IntegrationConfigSummary } from '../../types/api'

vi.mock('../../services/api', () => ({
  api: { put: vi.fn(), post: vi.fn() },
}))

vi.mock('../../hooks/useIntegrationHealth', () => ({
  useIntegrationHealth: vi.fn(),
}))

const integrationData: IntegrationConfigSummary[] = [
  {
    id: 'opensearch',
    name: 'OpenSearch',
    category: 'integrations',
    enabled: true,
    state: 'degraded',
    reason: 'OpenSearch ping failed.',
    last_checked_at: null,
    last_success_at: null,
    config: { host: 'localhost' },
    secret_flags: {},
    mode: 'web',
    config_owner: 'runtime-integration-db',
    secrets_owner: 'runtime-integration-db',
    remediation_hint: 'Verify host and port, then rerun test.',
    actionability: 'attention',
    supports_test_connection: true,
  },
]

describe('IntegrationControlPlane', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useIntegrationHealth).mockReturnValue({
      data: integrationData,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as any)
  })

  it('renders canonical control-plane groups and actionability semantics', () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <IntegrationControlPlane />
      </QueryClientProvider>
    )

    expect(screen.getByText('Integrations')).toBeInTheDocument()
    expect(screen.getByText('AI Providers')).toBeInTheDocument()
    expect(screen.getByText('Threat Intel')).toBeInTheDocument()
    expect(screen.getByText('Notifications')).toBeInTheDocument()
    expect(screen.getByText(/Actionability:/i)).toBeInTheDocument()
    expect(screen.getByText(/Remediation:/i)).toBeInTheDocument()
    expect(screen.getAllByText(/No integrations configured in this group yet/i).length).toBeGreaterThan(0)
  })
})

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import AdminPage from './AdminPage'
import { api } from '../../services/api'
import { useSOCStore } from '../../store/useSOCStore'
import type { AdminModule, AuditLog } from '../../types/api'

vi.mock('../../components/admin/DesktopRuntimePanel', () => ({
  default: () => <section>Desktop Runtime</section>,
}))

vi.mock('../../services/api', () => ({
  api: {
    get: vi.fn(),
  },
}))

type MockedApi = {
  get: ReturnType<typeof vi.fn>
}

const mockedApi = api as unknown as MockedApi

const modulesFixture: AdminModule[] = [
  {
    id: 'opensearch',
    name: 'OpenSearch Indexer',
    description: 'Live alert ingestion is active.',
    url: 'https://localhost:9200',
    status: 'ok',
    enabled: true,
  },
  {
    id: 'wazuh',
    name: 'Wazuh Manager',
    description: 'Configure Wazuh credentials to enable telemetry.',
    url: 'not configured',
    status: 'disabled',
    enabled: false,
  },
]

const auditLogsFixture: AuditLog[] = [
  {
    id: 1,
    user_id: 'admin-1',
    action: 'admin.user_created',
    entity_type: 'user',
    entity_id: 'user-2',
    details: { email: 'new@minisoc.local', role: 'analyst' },
    created_at: '2026-04-09T10:00:00+00:00',
  },
  {
    id: 2,
    user_id: null,
    action: 'auth.login',
    entity_type: 'session',
    entity_id: 'session-1',
    details: { result: 'success' },
    created_at: '2026-04-10T10:00:00+00:00',
  },
]

function renderWithProviders(ui: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  )
}

describe('AdminPage', () => {
  beforeEach(() => {
    mockedApi.get.mockReset()
    mockedApi.get.mockImplementation(async (url: string) => {
      if (url === '/admin/modules') {
        return { data: modulesFixture }
      }
      if (url === '/admin/audit-logs') {
        return { data: auditLogsFixture }
      }

      throw new Error(`Unhandled GET ${url}`)
    })

    useSOCStore.setState((state) => ({
      ...state,
      quickActions: [
        {
          id: 'qa-1',
          label: 'Summarize Alerts',
          icon: 'Bot',
          prompt: 'Summarize the active alert context.',
        },
      ],
      agentConfig: {
        model: 'groq',
        temperature: 0.3,
        systemPrompt: 'You are a SOC analyst assistant.',
      },
    }))

    window.HTMLElement.prototype.scrollIntoView = vi.fn()
  })

  it('renders module health and filters audit events by searchable details', async () => {
    renderWithProviders(<AdminPage />)

    expect(screen.getByText('Desktop Runtime')).toBeInTheDocument()
    expect(await screen.findByText('OpenSearch Indexer')).toBeInTheDocument()
    expect(screen.getByText('Wazuh Manager')).toBeInTheDocument()

    const table = await screen.findByRole('table', { name: 'Audit Trail' })
    expect(within(table).getByText('auth.login')).toBeInTheDocument()
    expect(within(table).getByText('admin.user_created')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Search audit trail'), {
      target: { value: 'new@minisoc.local' },
    })

    await waitFor(() => {
      expect(within(screen.getByRole('table', { name: 'Audit Trail' })).getByText('admin.user_created')).toBeInTheDocument()
    })
    expect(within(screen.getByRole('table', { name: 'Audit Trail' })).queryByText('auth.login')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))

    await waitFor(() => {
      expect(within(screen.getByRole('table', { name: 'Audit Trail' })).getByText('auth.login')).toBeInTheDocument()
    })
  })
})

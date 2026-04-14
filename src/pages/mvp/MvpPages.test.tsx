import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import DashboardPage from './DashboardPage'
import AlertsPage from './AlertsPage'
import IncidentsPage from './IncidentsPage'
import AIAnalystPage from './AIAnalystPage'
import { useAuthStore } from '../../store/useAuthStore'
import { useSOCStore } from '../../store/useSOCStore'
import { api } from '../../services/api'
import type { Alert, DashboardSummary, Incident, TimelinePoint, TopSourcePoint } from '../../types/api'

vi.mock('recharts', () => {
  const Container = ({ children }: { children?: ReactNode }) => <div>{children}</div>

  return {
    ResponsiveContainer: Container,
    BarChart: Container,
    Bar: () => <div />,
    CartesianGrid: () => <div />,
    Tooltip: () => <div />,
    XAxis: () => <div />,
    YAxis: () => <div />,
  }
})

vi.mock('../../features/alerts/components/AlertsTable', () => ({
  AlertsTable: ({
    alerts,
    selectedId,
    onSelectAlert,
  }: {
    alerts: Alert[]
    selectedId: string | null
    onSelectAlert: (id: string | null) => void
  }) => (
    <div data-testid="alerts-table">
      {alerts.map((alert) => (
        <button
          key={alert.id}
          onClick={() => onSelectAlert(alert.id)}
          aria-pressed={selectedId === alert.id}
        >
          {alert.rule}
        </button>
      ))}
    </div>
  ),
}))

vi.mock('../../services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}))

type MockedApi = {
  get: ReturnType<typeof vi.fn>
  post: ReturnType<typeof vi.fn>
  patch: ReturnType<typeof vi.fn>
}

const mockedApi = api as unknown as MockedApi

const dashboardSummary: DashboardSummary = {
  total_alerts: 2,
  new_alerts: 2,
  critical_alerts: 1,
  open_incidents: 1,
  top_severity_breakdown: {
    critical: 1,
    high: 1,
    medium: 0,
    low: 0,
  },
}

const dashboardTimeline: TimelinePoint[] = [
  { day: 'Mon', critical: 1, high: 0, medium: 0, low: 0 },
  { day: 'Tue', critical: 0, high: 1, medium: 0, low: 0 },
]

const topSources: TopSourcePoint[] = [{ src_ip: '185.220.101.45', count: 5 }]

const alertsFixture: Alert[] = [
  {
    id: 'ALT-9000',
    severity: 'critical',
    rule: 'SSH brute force against privileged endpoint',
    srcIp: '185.220.101.45',
    dstIp: '10.0.1.12',
    host: 'dc-01',
    timestamp: '2026-04-09T10:00:00+00:00',
    status: 'new',
    logType: 'wazuh',
    assigneeId: null,
    incidentId: null,
    mitre: [{ id: 'T1110', name: 'Brute Force', tactic: 'Credential Access' }],
  },
  {
    id: 'ALT-9001',
    severity: 'high',
    rule: 'Malware beacon detected',
    srcIp: '45.33.32.156',
    dstIp: '10.0.1.8',
    host: 'edge-01',
    timestamp: '2026-04-09T11:00:00+00:00',
    status: 'new',
    logType: 'suricata',
    assigneeId: null,
    incidentId: null,
    mitre: [{ id: 'T1071', name: 'Application Layer Protocol', tactic: 'Command and Control' }],
  },
]

const incidentsFixture: Incident[] = [
  {
    id: 'INC-4000',
    title: 'Critical brute-force investigation',
    severity: 'critical',
    status: 'open',
    description: 'Investigate repeated SSH failures against dc-01.',
    assignee_id: 'user-1',
    assignee_name: 'Analyst One',
    source_alert_id: 'ALT-9000',
    created_at: '2026-04-09T10:15:00+00:00',
    updated_at: '2026-04-09T10:15:00+00:00',
    closed_at: null,
    linked_alerts: [alertsFixture[0]],
    notes: [],
  },
]

function renderWithProviders(ui: ReactElement, initialEntries: string[] = ['/']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </QueryClientProvider>
  )
}

describe('MVP pages', () => {
  beforeEach(() => {
    mockedApi.get.mockReset()
    mockedApi.post.mockReset()
    mockedApi.patch.mockReset()

    useAuthStore.setState({
      token: 'test-token',
      user: {
        id: 'user-1',
        name: 'Analyst One',
        email: 'analyst@minisoc.local',
        role: 'analyst',
      },
      isAuthenticated: true,
      hasHydrated: true,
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

    mockedApi.get.mockImplementation(async (url: string, config?: { params?: { status?: string } }) => {
      if (url === '/dashboard/summary') {
        return { data: dashboardSummary }
      }
      if (url === '/runtime/status') {
        return {
          data: {
            mode: 'web',
            database: 'sqlite',
            config_source: 'environment',
            degraded: true,
            alerts_source: 'fallback',
            default_ai_model: 'groq',
            desktop: false,
            runtime_health: 'fallback',
            fallback_active: true,
            fallback_reason: 'OpenSearch ping failed.',
            primary_remediation_hint: 'Review OpenSearch settings and run test connection.',
            ownership: {
              mode: 'web',
              bootstrap_config_owner: 'backend-environment',
              runtime_integration_owner: 'runtime-integration-db',
              secrets_owner: 'runtime-integration-db',
              ui_preferences_owner: 'frontend-ui',
            },
            services: [
              {
                id: 'opensearch',
                name: 'OpenSearch',
                status: 'degraded',
                configured: true,
                enabled: true,
                url: 'localhost:9200',
                message: 'OpenSearch ping failed.',
                using_fallback: true,
                reason: 'OpenSearch ping failed.',
                remediation_hint: 'Review OpenSearch settings.',
                last_checked_at: null,
                last_success_at: null,
              },
            ],
          },
        }
      }
      if (url === '/dashboard/timeline') {
        return { data: dashboardTimeline }
      }
      if (url === '/dashboard/top-sources') {
        return { data: topSources }
      }
      if (url === '/alerts/') {
        if (config?.params?.status === 'new') {
          return { data: alertsFixture }
        }
        return { data: alertsFixture }
      }
      if (url === '/incidents/') {
        return { data: incidentsFixture }
      }
      if (url === '/ai/context/alert/ALT-9000') {
        return {
          data: {
            context_type: 'alert',
            context_id: 'ALT-9000',
            context_title: 'Alert ALT-9000',
            context_summary: 'Critical SSH brute-force against dc-01.',
            latest_events: ['Failed password from 185.220.101.45'],
          },
        }
      }

      throw new Error(`Unhandled GET ${url}`)
    })

    mockedApi.patch.mockResolvedValue({ data: { ...alertsFixture[0], status: 'acknowledged' } })
    mockedApi.post.mockImplementation(async (url: string) => {
      if (url === '/incidents/INC-4000/notes') {
        return {
          data: {
            ...incidentsFixture[0],
            notes: [
              {
                id: 1,
                incident_id: 'INC-4000',
                author_id: 'user-1',
                author_name: 'Analyst One',
                body: 'Host isolated for containment.',
                created_at: '2026-04-09T10:20:00+00:00',
              },
            ],
          },
        }
      }
      if (url === '/ai/analyze-alert') {
        return { data: { response: 'Contextual response ready.' } }
      }

      throw new Error(`Unhandled POST ${url}`)
    })

    window.HTMLElement.prototype.scrollIntoView = vi.fn()
  })

  it('renders dashboard data from API payloads', async () => {
    renderWithProviders(<DashboardPage />)

    expect(screen.getByText('Security Overview')).toBeInTheDocument()
    await screen.findByText('2')
    expect(screen.getByText('185.220.101.45')).toBeInTheDocument()
    expect(screen.getByText('SSH brute force against privileged endpoint')).toBeInTheDocument()
    expect(screen.getByText(/Data state: Fallback/i)).toBeInTheDocument()
    expect(screen.getByText(/Check Admin > Runtime for integration remediation actions/i)).toBeInTheDocument()
  })

  it('renders alerts and executes a status mutation from the detail panel', async () => {
    renderWithProviders(<AlertsPage />, ['/alerts'])

    await screen.findByText('SSH brute force against privileged endpoint')
    await screen.findByRole('button', { name: 'Acknowledge' })
    expect(screen.getByText(/Fallback data active/i)).toBeInTheDocument()
    expect(screen.getByText(/Remediation:/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Acknowledge' }))

    await waitFor(() => {
      expect(mockedApi.patch).toHaveBeenCalledWith('/alerts/ALT-9000/status', { status: 'acknowledged' })
    })
  })

  it('renders incidents and saves a note through the API', async () => {
    renderWithProviders(<IncidentsPage />, ['/incidents'])

    await screen.findByText('Critical brute-force investigation')
    fireEvent.change(screen.getByPlaceholderText('Add analyst note...'), {
      target: { value: 'Host isolated for containment.' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Save Note/i }))

    await waitFor(() => {
      expect(mockedApi.post).toHaveBeenCalledWith('/incidents/INC-4000/notes', {
        body: 'Host isolated for containment.',
      })
    })
  })

  it('loads contextual AI analysis and sends the request through the alert flow', async () => {
    renderWithProviders(<AIAnalystPage />, ['/ai?contextType=alert&contextId=ALT-9000'])

    await screen.findByText('Alert ALT-9000')
    fireEvent.change(screen.getByPlaceholderText('Ask MiniSOC about the selected context...'), {
      target: { value: 'Give me triage guidance.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))

    await waitFor(() => {
      expect(mockedApi.post).toHaveBeenCalledWith('/ai/analyze-alert', {
        model: 'groq',
        prompt: 'Give me triage guidance.',
        context_type: 'alert',
        context_id: 'ALT-9000',
        system_prompt: 'You are a SOC analyst assistant.',
      })
    })

    await screen.findByText('Contextual response ready.')
  })
})

import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'

import DesktopRuntimePanel from './DesktopRuntimePanel'
import * as desktopConfig from '../../lib/desktopConfig'
import { api } from '../../services/api'
import type { DesktopConfig, RuntimeStatus } from '../../types/api'

vi.mock('../../services/api', () => ({
  api: { get: vi.fn() },
}))

vi.mock('../../lib/desktopConfig', () => ({
  loadDesktopConfig: vi.fn(),
  saveDesktopConfig: vi.fn(),
}))

const runtime: RuntimeStatus = {
  mode: 'desktop',
  database: 'sqlite',
  config_source: 'electron',
  degraded: false,
  alerts_source: 'fallback',
  default_ai_model: 'ollama',
  desktop: true,
  runtime_health: 'fallback',
  fallback_active: true,
  fallback_reason: 'OpenSearch is unavailable.',
  primary_remediation_hint: 'Check OpenSearch connectivity.',
  ownership: {
    mode: 'desktop',
    bootstrap_config_owner: 'electron-secure-config',
    runtime_integration_owner: 'electron-secure-config',
    secrets_owner: 'electron-secure-config',
    ui_preferences_owner: 'frontend-ui',
  },
  services: [],
}

const desktopCfg: DesktopConfig = {
  desktop_enabled: true,
  mode: 'desktop',
  ownership: runtime.ownership,
  seeded_admin_email: 'admin@minisoc.local',
  default_ai_model: 'ollama',
  open_search_host: 'localhost',
  open_search_port: 9200,
  open_search_use_ssl: false,
  open_search_verify_certs: false,
  open_search_ssl_assert_hostname: false,
  open_search_ssl_show_warn: true,
  open_search_timeout_seconds: 2,
  wazuh_manager_url: 'http://localhost:55000',
  wazuh_api_username: '',
  ollama_base_url: 'http://localhost:11434',
  groq_api_key_configured: false,
  gemini_api_key_configured: false,
  restart_required: true,
  setup_completed: true,
  secrets_protected: true,
}

describe('DesktopRuntimePanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(api.get).mockImplementation(async (url: string) => {
      if (url === '/runtime/status') {
        return { data: runtime }
      }
      throw new Error(`unexpected ${url}`)
    })
    vi.mocked(desktopConfig.loadDesktopConfig).mockResolvedValue(desktopCfg)
  })

  it('shows desktop runtime heading when config enabled', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <DesktopRuntimePanel />
      </QueryClientProvider>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Desktop Runtime/i })).toBeInTheDocument()
    })
    expect(await screen.findByDisplayValue('localhost')).toBeInTheDocument()
  })
})

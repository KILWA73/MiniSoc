import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'

import DesktopSetupPage from './DesktopSetupPage'
import * as desktopConfig from '../lib/desktopConfig'

vi.mock('../lib/desktopConfig', () => ({
  loadDesktopSetupStatus: vi.fn(),
  loadDesktopConfig: vi.fn(),
  saveDesktopConfig: vi.fn(),
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  }
})

describe('DesktopSetupPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders blocked secure storage state when desktop setup is unavailable', async () => {
    vi.mocked(desktopConfig.loadDesktopSetupStatus).mockResolvedValue({
      available: false,
      first_run: true,
      setup_completed: false,
      secrets_protected: false,
      insecure_storage_allowed: false,
      seeded_admin_email: 'admin@minisoc.local',
      config_path: 'C:/tmp/desktop-config.json',
      blocked_reason: 'MiniSOC secure desktop storage is unavailable.',
    })

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <DesktopSetupPage />
      </QueryClientProvider>
    )

    await waitFor(() => {
      expect(screen.getByText(/Desktop setup blocked/i)).toBeInTheDocument()
    })
    expect(screen.getByText(/Secure storage is unavailable/i)).toBeInTheDocument()
    expect(screen.getByText(/MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE=1/i)).toBeInTheDocument()
    expect(screen.getByText(/secure desktop storage is unavailable/i)).toBeInTheDocument()
    expect(screen.getByText(/Enable OS-backed secure storage/i)).toBeInTheDocument()
  })
})

import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'

import DesktopSetupGuard from './DesktopSetupGuard'
import * as desktopConfig from '../lib/desktopConfig'
import * as runtime from '../lib/runtime'
import { useAuthStore } from '../store/useAuthStore'

vi.mock('../lib/desktopConfig', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/desktopConfig')>()
  return {
    ...actual,
    loadDesktopSetupStatus: vi.fn(),
  }
})

vi.mock('../lib/runtime', () => ({
  getApiBaseUrl: vi.fn(() => 'http://127.0.0.1:8000/api'),
  isDesktopApp: vi.fn(),
}))

function renderGuard(initialPath: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route element={<DesktopSetupGuard />}>
            <Route path="/dashboard" element={<div>Dashboard page</div>} />
            <Route path="/setup" element={<div>Setup page</div>} />
            <Route path="/login" element={<div>Login page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('DesktopSetupGuard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(runtime.isDesktopApp).mockReturnValue(false)
    useAuthStore.setState({ token: null, user: null, isAuthenticated: false, hasHydrated: true })
  })

  it('renders outlet when not desktop without waiting on setup query', () => {
    const client = new QueryClient()
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route element={<DesktopSetupGuard />}>
              <Route path="/dashboard" element={<div>Web dashboard</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    )
    expect(screen.getByText('Web dashboard')).toBeInTheDocument()
  })

  it('redirects to setup when desktop and setup incomplete', async () => {
    vi.mocked(runtime.isDesktopApp).mockReturnValue(true)
    vi.mocked(desktopConfig.loadDesktopSetupStatus).mockResolvedValue({
      available: true,
      first_run: true,
      setup_completed: false,
      secrets_protected: true,
      seeded_admin_email: 'admin@minisoc.local',
      config_path: '/tmp/cfg',
    })

    renderGuard('/dashboard')

    await waitFor(() => {
      expect(screen.getByText('Setup page')).toBeInTheDocument()
    })
  })

  it('redirects to setup when desktop runtime is blocked (available=false)', async () => {
    vi.mocked(runtime.isDesktopApp).mockReturnValue(true)
    vi.mocked(desktopConfig.loadDesktopSetupStatus).mockResolvedValue({
      available: false,
      first_run: true,
      setup_completed: false,
      secrets_protected: false,
      insecure_storage_allowed: false,
      seeded_admin_email: 'admin@minisoc.local',
      config_path: '/tmp/cfg',
      blocked_reason: 'Secure desktop storage is unavailable.',
    })

    renderGuard('/dashboard')

    await waitFor(() => {
      expect(screen.getByText('Setup page')).toBeInTheDocument()
    })
  })

  it('redirects away from setup to login when completed and unauthenticated', async () => {
    vi.mocked(runtime.isDesktopApp).mockReturnValue(true)
    vi.mocked(desktopConfig.loadDesktopSetupStatus).mockResolvedValue({
      available: true,
      first_run: false,
      setup_completed: true,
      secrets_protected: true,
      seeded_admin_email: 'admin@minisoc.local',
      config_path: '/tmp/cfg',
    })

    renderGuard('/setup')

    await waitFor(() => {
      expect(screen.getByText('Login page')).toBeInTheDocument()
    })
  })
})

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useCurrentSession } from './useCurrentSession'
import { api } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'

vi.mock('../services/api', () => ({
  api: {
    get: vi.fn(),
  },
}))

vi.mock('../lib/jwt', () => ({
  isAccessTokenExpired: vi.fn(),
}))

import { isAccessTokenExpired } from '../lib/jwt'

function Wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

function Probe() {
  useCurrentSession()
  return null
}

describe('useCurrentSession', () => {
  beforeEach(() => {
    vi.mocked(api.get).mockReset()
    vi.mocked(isAccessTokenExpired).mockReturnValue(false)
    useAuthStore.setState({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Analyst', email: 'analyst@minisoc.local', role: 'analyst' },
      isAuthenticated: true,
      hasHydrated: true,
    })
  })

  it('does not clear session on transient me() errors', async () => {
    vi.mocked(api.get).mockRejectedValue({
      response: { status: 500 },
    })

    render(<Probe />, { wrapper: Wrapper })

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/auth/me')
    })

    // Desired lifecycle behavior: only auth failures clear session, not transient backend errors.
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
  })

  it('clears session on explicit auth failures', async () => {
    vi.mocked(api.get).mockRejectedValue({
      response: { status: 401 },
    })

    render(<Probe />, { wrapper: Wrapper })

    await waitFor(() => {
      expect(useAuthStore.getState().isAuthenticated).toBe(false)
    })
  })
})

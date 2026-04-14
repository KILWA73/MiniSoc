import { beforeEach, describe, expect, it, vi } from 'vitest'
import axios from 'axios'

import { api } from './api'
import { useAuthStore } from '../store/useAuthStore'

vi.mock('../lib/jwt', () => ({
  isAccessTokenExpired: vi.fn(),
}))

vi.mock('../lib/runtime', () => ({
  getApiBaseUrl: vi.fn(() => 'http://127.0.0.1:8000/api'),
  redirectToLoginRoute: vi.fn(),
}))

import { isAccessTokenExpired } from '../lib/jwt'
import { redirectToLoginRoute } from '../lib/runtime'

describe('api auth interceptors', () => {
  beforeEach(() => {
    vi.mocked(isAccessTokenExpired).mockReturnValue(false)
    useAuthStore.setState({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Analyst', email: 'analyst@minisoc.local', role: 'analyst' },
      isAuthenticated: true,
      hasHydrated: true,
    })
  })

  it('injects bearer token on outgoing requests', async () => {
    const requestHandler = api.interceptors.request.handlers?.[0]?.fulfilled
    expect(requestHandler).toBeDefined()
    const config = await requestHandler?.({ headers: {} } as any)
    expect(config).toBeDefined()
    expect(config!.headers.Authorization).toBe('Bearer jwt-token')
  })

  it('logs out and redirects on expired token before request', async () => {
    vi.mocked(isAccessTokenExpired).mockReturnValue(true)
    const requestHandler = api.interceptors.request.handlers?.[0]?.fulfilled
    expect(requestHandler).toBeDefined()

    await expect(requestHandler?.({ headers: {} } as any)).rejects.toBeInstanceOf(axios.Cancel)
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(redirectToLoginRoute).toHaveBeenCalled()
  })
})

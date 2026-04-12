import { beforeEach, describe, expect, it, vi } from 'vitest'

import { logoutWithRevoke } from './authSession'
import { api } from './api'
import { useAuthStore } from '../store/useAuthStore'

vi.mock('./api', () => ({
  api: {
    post: vi.fn(),
  },
}))

vi.mock('../lib/runtime', () => ({
  redirectToLoginRoute: vi.fn(),
}))

describe('logoutWithRevoke', () => {
  beforeEach(() => {
    vi.mocked(api.post).mockReset()
    useAuthStore.setState({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Analyst', email: 'analyst@minisoc.local', role: 'analyst' },
      isAuthenticated: true,
      hasHydrated: true,
    })
  })

  it('revokes the backend session and clears local auth state', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: {} })

    await logoutWithRevoke({ redirect: false })

    expect(api.post).toHaveBeenCalledWith('/auth/logout')
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().token).toBeNull()
  })

  it('clears local auth state when backend revoke fails', async () => {
    vi.mocked(api.post).mockRejectedValue(new Error('offline'))

    await logoutWithRevoke({ redirect: false })

    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().token).toBeNull()
  })
})

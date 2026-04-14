import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import AuthGuard from './AuthGuard'
import { useAuthStore } from '../store/useAuthStore'

vi.mock('../lib/jwt', () => ({
  isAccessTokenExpired: vi.fn(),
}))

import { isAccessTokenExpired } from '../lib/jwt'

describe('AuthGuard', () => {
  beforeEach(() => {
    vi.mocked(isAccessTokenExpired).mockReturnValue(false)
    useAuthStore.setState({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Analyst', email: 'analyst@minisoc.local', role: 'analyst' },
      isAuthenticated: true,
      hasHydrated: true,
    })
  })

  it('renders protected route when authenticated', () => {
    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route element={<AuthGuard />}>
            <Route path="/protected" element={<div>protected-content</div>} />
          </Route>
          <Route path="/login" element={<div>login-page</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByText('protected-content')).toBeInTheDocument()
  })

  it('redirects to login when token is expired', () => {
    vi.mocked(isAccessTokenExpired).mockReturnValue(true)

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route element={<AuthGuard />}>
            <Route path="/protected" element={<div>protected-content</div>} />
          </Route>
          <Route path="/login" element={<div>login-page</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByText('login-page')).toBeInTheDocument()
  })
})

import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi, beforeEach } from 'vitest'

import LoginPage from './LoginPage'
import { api } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'

vi.mock('../services/api', () => ({
  api: { post: vi.fn() },
}))

describe('LoginPage', () => {
  beforeEach(() => {
    useAuthStore.setState({
      token: null,
      user: null,
      isAuthenticated: false,
      hasHydrated: true,
    })
    vi.mocked(api.post).mockReset()
  })

  it('submits credentials and navigates on success', async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: {
        access_token: 'tok',
        user: { id: '1', name: 'Admin', email: 'admin@minisoc.local', role: 'admin' as const },
      },
    })

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<div>Dashboard OK</div>} />
        </Routes>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByTestId('login-email'), { target: { value: 'admin@minisoc.local' } })
    fireEvent.change(screen.getByTestId('login-password'), {
      target: { value: 'correct-horse-battery-staple' },
    })
    fireEvent.click(screen.getByTestId('login-submit'))

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/auth/login',
        expect.any(URLSearchParams),
        expect.objectContaining({ headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
      )
    })
    await screen.findByText('Dashboard OK')
    expect(useAuthStore.getState().token).toBe('tok')
  })

  it('shows error when login fails', async () => {
    vi.mocked(api.post).mockRejectedValue({ response: { data: { detail: 'Bad credentials' } } })

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    )

    fireEvent.click(screen.getByTestId('login-submit'))
    await screen.findByText('Bad credentials')
  })
})

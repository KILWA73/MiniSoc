import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useRealtimeSync } from './useRealtimeSync'
import { api } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'

vi.mock('../services/api', () => ({
  api: {
    post: vi.fn(),
  },
}))

class MockWebSocket {
  static instances: MockWebSocket[] = []
  static OPEN = 1

  readyState = MockWebSocket.OPEN
  onmessage: ((event: MessageEvent) => void) | null = null
  close = vi.fn()
  send = vi.fn()

  constructor(public url: string, public protocols?: string | string[]) {
    MockWebSocket.instances.push(this)
  }
}

function TestComponent() {
  useRealtimeSync()
  return null
}

function Wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

describe('useRealtimeSync', () => {
  beforeEach(() => {
    vi.mocked(api.post).mockResolvedValue({ data: { ticket: 'socket-ticket' } })
    MockWebSocket.instances = []
    vi.stubGlobal('WebSocket', MockWebSocket)
    useAuthStore.setState({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Analyst', email: 'analyst@minisoc.local', role: 'analyst' },
      isAuthenticated: true,
      hasHydrated: true,
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('requests a one-time ticket and opens the socket without a token query string', async () => {
    render(<TestComponent />, { wrapper: Wrapper })

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/auth/ws-ticket')
      expect(MockWebSocket.instances).toHaveLength(1)
    })

    const socket = MockWebSocket.instances[0]
    expect(socket.url).toMatch(/^ws:\/\/(127\.0\.0\.1|localhost):8000\/api\/ws\/stream$/)
    expect(socket.url).not.toContain('token=')
    expect(socket.protocols).toEqual(['minisoc.ws.v1', 'ticket.socket-ticket'])
  })
})

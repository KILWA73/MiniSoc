import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { useUnreadAlerts } from './useUnreadAlerts'
import { api } from '../services/api'

vi.mock('../services/api', () => ({
  api: {
    get: vi.fn(),
  },
}))

function Wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

function Probe() {
  const { unreadCount, isSuccess } = useUnreadAlerts()
  return <div>{isSuccess ? unreadCount : 'loading'}</div>
}

describe('useUnreadAlerts', () => {
  it('fetches unread alerts with shared query behavior', async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: [{ id: 'ALT-1' }, { id: 'ALT-2' }],
    } as any)

    render(<Probe />, { wrapper: Wrapper })

    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument()
    })

    expect(api.get).toHaveBeenCalledWith('/alerts/', { params: { status: 'new' } })
  })
})

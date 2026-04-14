import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { useRuntimeStatus } from './useRuntimeStatus'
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
  const { data, isSuccess } = useRuntimeStatus()
  return <div>{isSuccess ? data?.alerts_source : 'loading'}</div>
}

describe('useRuntimeStatus', () => {
  it('fetches runtime status with canonical shared hook', async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: { alerts_source: 'fallback' },
    } as any)

    render(<Probe />, { wrapper: Wrapper })

    await waitFor(() => {
      expect(screen.getByText('fallback')).toBeInTheDocument()
    })

    expect(api.get).toHaveBeenCalledWith('/runtime/status')
  })
})

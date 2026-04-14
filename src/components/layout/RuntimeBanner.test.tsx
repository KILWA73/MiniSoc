import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import RuntimeBanner from './RuntimeBanner'

vi.mock('../../hooks/useRuntimeStatus', () => ({
  useRuntimeStatus: vi.fn(),
}))

import { useRuntimeStatus } from '../../hooks/useRuntimeStatus'

describe('RuntimeBanner', () => {
  it('renders fallback state and remediation hint when runtime is unhealthy', () => {
    vi.mocked(useRuntimeStatus).mockReturnValue({
      data: {
        runtime_health: 'fallback',
        fallback_reason: 'OpenSearch ping failed.',
        primary_remediation_hint: 'Review OpenSearch connectivity in Admin.',
        fallback_active: true,
        database: 'sqlite',
        services: [
          {
            id: 'opensearch',
            remediation_hint: 'Run OpenSearch connection test.',
          },
        ],
      },
    } as any)

    render(<RuntimeBanner />)
    expect(screen.getByText('Runtime Fallback')).toBeInTheDocument()
    expect(screen.getByText(/OpenSearch ping failed/i)).toBeInTheDocument()
    expect(screen.getByText(/Run OpenSearch connection test/i)).toBeInTheDocument()
  })

  it('does not render banner when runtime is healthy', () => {
    vi.mocked(useRuntimeStatus).mockReturnValue({
      data: { runtime_health: 'healthy' },
    } as any)

    const { container } = render(<RuntimeBanner />)
    expect(container.firstChild).toBeNull()
  })

  it('renders disabled runtime health state with fallback/live chip', () => {
    vi.mocked(useRuntimeStatus).mockReturnValue({
      data: {
        runtime_health: 'disabled',
        fallback_reason: 'Primary ingestion disabled by operator.',
        fallback_active: false,
        database: 'sqlite',
        services: [],
      },
    } as any)

    render(<RuntimeBanner />)
    expect(screen.getByText('Runtime Disabled')).toBeInTheDocument()
    expect(screen.getByText(/alerts: live/i)).toBeInTheDocument()
  })
})

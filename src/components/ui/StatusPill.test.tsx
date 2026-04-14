import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import StatusPill from './StatusPill'

describe('StatusPill', () => {
  it.each([
    ['neutral', 'border-white/10'],
    ['info', 'border-brand-blue/30'],
    ['success', 'border-brand-green/30'],
    ['warning', 'border-brand-amber/30'],
    ['danger', 'border-brand-red/35'],
  ] as const)('applies %s tone contract classes', (tone, token) => {
    const { container } = render(<StatusPill tone={tone}>state</StatusPill>)
    const pill = container.querySelector('span')
    if (!pill) {
      throw new Error('pill not rendered')
    }
    expect(pill.className).toContain('status-chip')
    expect(pill.className).toContain(token)
  })

  it('renders provided content', () => {
    render(<StatusPill tone="info">Live telemetry</StatusPill>)
    expect(screen.getByText('Live telemetry')).toBeInTheDocument()
  })
})

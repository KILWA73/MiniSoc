import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import StatusBadge from './StatusBadge'

describe('StatusBadge', () => {
  it('renders aria label and status-chip contract class', () => {
    const { container } = render(<StatusBadge status="degraded" />)
    const badge = screen.getByRole('status', { name: /Status: degraded/i })
    expect(badge).toBeInTheDocument()
    const el = container.querySelector('[role="status"]')
    if (!el) {
      throw new Error('badge not rendered')
    }
    expect(el.className).toContain('status-chip')
  })

  it.each([
    ['healthy', 'border-brand-green/30'],
    ['configured', 'border-brand-blue/30'],
    ['misconfigured', 'border-brand-red/35'],
    ['degraded', 'border-brand-amber/30'],
    ['disabled', 'border-white/10'],
  ] as const)('maps %s to expected tone class token', (status, token) => {
    const { container } = render(<StatusBadge status={status} />)
    const badge = container.querySelector('[role="status"]')
    if (!badge) {
      throw new Error('badge not rendered')
    }
    expect(badge.className).toContain(token)
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import PageHeader from './PageHeader'

describe('PageHeader', () => {
  it('renders comfortable density by default', () => {
    const { container } = render(<PageHeader title="Control Plane" />)
    const header = container.querySelector('header')
    if (!header) {
      throw new Error('header not rendered')
    }
    expect(header.className).toContain('density-comfortable')
  })

  it('renders compact density when requested', () => {
    const { container } = render(<PageHeader title="Alert Queue" density="compact" />)
    const header = container.querySelector('header')
    if (!header) {
      throw new Error('header not rendered')
    }
    expect(header.className).toContain('density-compact')
  })

  it('renders eyebrow, description and actions content', () => {
    render(
      <PageHeader
        title="Security Overview"
        eyebrow="Operations"
        description="Monitor runtime and alerts."
        actions={<button type="button">Refresh</button>}
      />
    )
    expect(screen.getByText('Operations')).toBeInTheDocument()
    expect(screen.getByText('Monitor runtime and alerts.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import ThreatBadge from './ThreatBadge'

describe('ThreatBadge', () => {
  it.each([
    ['critical', 'CRITICAL'],
    ['high', 'HIGH'],
    ['medium', 'MEDIUM'],
    ['low', 'LOW'],
    ['info', 'INFO'],
  ] as const)('renders correct label for severity "%s"', (severity, label) => {
    render(<ThreatBadge severity={severity} />)
    expect(screen.getByRole('status')).toHaveTextContent(label)
  })

  it('has correct aria-label for critical severity', () => {
    render(<ThreatBadge severity="critical" />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Severity: CRITICAL')
  })

  it('has correct aria-label for info severity', () => {
    render(<ThreatBadge severity="info" />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Severity: INFO')
  })

  it('applies animate-pulse-fast class on critical dot by default', () => {
    const { container } = render(<ThreatBadge severity="critical" />)
    const dot = container.querySelector('[aria-hidden="true"]')
    expect(dot?.className).toContain('animate-pulse-fast')
  })

  it('does not apply animate-pulse-fast on medium without pulse prop', () => {
    const { container } = render(<ThreatBadge severity="medium" />)
    const dot = container.querySelector('[aria-hidden="true"]')
    expect(dot?.className).not.toContain('animate-pulse-fast')
  })

  it('applies animate-pulse-fast when pulse=true on any severity', () => {
    const { container } = render(<ThreatBadge severity="low" pulse={true} />)
    const dot = container.querySelector('[aria-hidden="true"]')
    expect(dot?.className).toContain('animate-pulse-fast')
  })

  it('applies sm size class when size="sm"', () => {
    const { container } = render(<ThreatBadge severity="high" size="sm" />)
    const badge = container.querySelector('[role="status"]')
    expect(badge?.className).toContain('text-[8px]')
  })

  it('applies md size class by default', () => {
    const { container } = render(<ThreatBadge severity="high" />)
    const badge = container.querySelector('[role="status"]')
    expect(badge?.className).toContain('text-[9px]')
  })

  it('forwards extra className to the root element', () => {
    const { container } = render(<ThreatBadge severity="low" className="my-custom-class" />)
    const badge = container.querySelector('[role="status"]')
    expect(badge?.className).toContain('my-custom-class')
  })
})

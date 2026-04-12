import React from 'react'

type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'

interface ThreatBadgeProps {
  severity: Severity
  pulse?: boolean
  size?: 'sm' | 'md'
  className?: string
}

import { SEVERITY_CLASSES } from '../../theme/severity'

const ThreatBadge: React.FC<ThreatBadgeProps> = ({
  severity,
  pulse = false,
  size = 'md',
  className = '',
}) => {
  const cfg = SEVERITY_CLASSES[severity]
  const isSm = size === 'sm'

  return (
    <span
      role="status"
      aria-label={`Severity: ${severity.toUpperCase()}`}
      className={`inline-flex items-center gap-1.5 rounded border font-mono font-bold uppercase tracking-widest
        ${cfg.bg} ${cfg.border} ${cfg.text}
        ${isSm ? 'text-[8px] px-1.5 py-0.5' : 'text-[9px] px-2 py-1'}
        ${className}`}
    >
      <span
        aria-hidden="true"
        className={`rounded-full shrink-0 ${cfg.indicator}
          ${isSm ? 'w-1 h-1' : 'w-1.5 h-1.5'}
          ${pulse || severity === 'critical' ? 'animate-pulse-fast' : ''}`}
      />
      {severity.toUpperCase()}
    </span>
  )
}

export default ThreatBadge

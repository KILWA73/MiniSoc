import type { FC } from 'react'

import type { ServiceStatus } from '../../types/api'

type StatusBadgeStatus = ServiceStatus | 'enabled'

interface StatusBadgeProps {
  status: StatusBadgeStatus
  label?: string
  className?: string
}

function getStatusBadgeClasses(status: StatusBadgeStatus): string {
  switch (status) {
    case 'ok':
    case 'healthy':
    case 'enabled':
      return 'border-brand-green/30 bg-brand-green/10 text-brand-green'
    case 'configured':
      return 'border-brand-blue/30 bg-brand-blue/10 text-brand-blue'
    case 'misconfigured':
      return 'border-brand-red/35 bg-brand-red/10 text-brand-red'
    case 'degraded':
    case 'error':
      return 'border-brand-amber/30 bg-brand-amber/10 text-brand-amber'
    case 'disabled':
    case 'unknown':
      return 'border-white/10 bg-white/[0.03] text-text-tertiary'
  }
}

const StatusBadge: FC<StatusBadgeProps> = ({ status, label, className = '' }) => {
  return (
    <span
      role="status"
      aria-label={`Status: ${label ?? status}`}
      className={`status-chip font-mono text-[10px] font-bold uppercase ${getStatusBadgeClasses(status)} ${className}`}
    >
      {label ?? status}
    </span>
  )
}

export default StatusBadge

import type { FC, ReactNode } from 'react'

type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

interface StatusPillProps {
  tone?: StatusTone
  children: ReactNode
  className?: string
}

const TONE_CLASS: Record<StatusTone, string> = {
  neutral: 'border-white/10 bg-white/[0.03] text-text-secondary',
  info: 'border-brand-blue/30 bg-brand-blue/10 text-brand-blue',
  success: 'border-brand-green/30 bg-brand-green/10 text-brand-green',
  warning: 'border-brand-amber/30 bg-brand-amber/10 text-brand-amber',
  danger: 'border-brand-red/35 bg-brand-red/10 text-brand-red',
}

const StatusPill: FC<StatusPillProps> = ({ tone = 'neutral', children, className = '' }) => {
  return (
    <span className={`status-chip ${TONE_CLASS[tone]} ${className}`}>
      {children}
    </span>
  )
}

export default StatusPill

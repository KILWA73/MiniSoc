import React from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface KPICardProps {
  label: string
  value: string | number
  delta?: string
  /** 'up' = red for alerts, 'down' = green, 'neutral' = gray */
  trend?: 'up' | 'down' | 'neutral'
  /** If true, red means bad (alerts increasing). If false, red means good (e.g. health dropping). */
  invertColor?: boolean
  accentColor?: string
  icon?: React.ElementType
  className?: string
}

const KPICard: React.FC<KPICardProps> = ({
  label,
  value,
  delta,
  trend = 'neutral',
  invertColor = true,
  accentColor = '#3D8EF0',
  icon: Icon,
  className = '',
}) => {
  const trendColor =
    trend === 'neutral'
      ? 'text-text-tertiary'
      : invertColor
      ? trend === 'up'
        ? 'text-brand-red'
        : 'text-brand-green'
      : trend === 'up'
      ? 'text-brand-green'
      : 'text-brand-red'

  const TrendIcon =
    trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus

  return (
    <div
      className={`kpi-card group cursor-default flex flex-col justify-between min-h-[100px] ${className}`}
      style={{ '--accent': accentColor } as React.CSSProperties}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <span className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest leading-tight">
          {label}
        </span>
        {Icon && (
          <Icon
            size={14}
            className="text-text-tertiary group-hover:text-brand-blue transition-colors shrink-0"
          />
        )}
      </div>

      {/* Value */}
      <div
        className="text-3xl font-display font-black tracking-tighter leading-none"
        style={{ color: accentColor }}
      >
        {value}
      </div>

      {/* Trend Delta */}
      {delta && (
        <div className={`flex items-center gap-1 mt-3 ${trendColor}`}>
          <TrendIcon size={11} />
          <span className="text-[9px] font-mono">{delta} vs 24h</span>
        </div>
      )}
    </div>
  )
}

export default KPICard

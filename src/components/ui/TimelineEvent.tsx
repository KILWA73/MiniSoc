import React from 'react'
import { ShieldAlert, User, FileText, Terminal } from 'lucide-react'

type EventType = 'alert' | 'log' | 'user-action' | 'system'

interface TimelineEventProps {
  type: EventType
  title: string
  description?: string
  timestamp: string
  meta?: string
  isLast?: boolean
}

const TYPE_CONFIG: Record<EventType, { icon: React.ElementType; color: string; bg: string }> = {
  alert: { icon: ShieldAlert, color: 'text-brand-red', bg: 'bg-brand-red/15 border-brand-red/30' },
  log: { icon: Terminal, color: 'text-brand-teal', bg: 'bg-brand-teal/10 border-brand-teal/20' },
  'user-action': { icon: User, color: 'text-brand-blue', bg: 'bg-brand-blue/10 border-brand-blue/20' },
  system: { icon: FileText, color: 'text-text-secondary', bg: 'bg-bg-elevated border-white/10' },
}

const TimelineEvent: React.FC<TimelineEventProps> = ({
  type,
  title,
  description,
  timestamp,
  meta,
  isLast = false,
}) => {
  const cfg = TYPE_CONFIG[type]
  const Icon = cfg.icon

  return (
    <div className="flex gap-3 group">
      {/* Line + Icon */}
      <div className="flex flex-col items-center shrink-0">
        <div
          className={`w-7 h-7 rounded border flex items-center justify-center shrink-0 mt-0.5 ${cfg.bg}`}
        >
          <Icon size={13} aria-hidden="true" className={cfg.color} />
        </div>
        {!isLast && (
          <div className="w-px flex-1 mt-1 bg-white/5 min-h-[20px]" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 pb-5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-bold text-text-primary font-body">{title}</span>
          <span className="text-[9px] font-mono text-text-tertiary whitespace-nowrap">{timestamp}</span>
        </div>
        {description && (
          <p className="text-[10px] text-text-secondary mt-1 leading-relaxed font-body">{description}</p>
        )}
        {meta && (
          <span className="inline-block mt-1.5 text-[9px] font-mono text-text-tertiary bg-bg-elevated px-1.5 py-0.5 rounded border border-white/5">
            {meta}
          </span>
        )}
      </div>
    </div>
  )
}

export default TimelineEvent

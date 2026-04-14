import React from 'react'
import { List, type RowComponentProps } from 'react-window'
import { AutoSizer as ReactAutoSizer } from 'react-virtualized-auto-sizer'
// Bypass strict React 18 children type incompatibility
const AutoSizer = ReactAutoSizer as any
import { MoreHorizontal } from 'lucide-react'
import ThreatBadge from '../../../components/ui/ThreatBadge'
import MonoText from '../../../components/ui/MonoText'
import type { Alert } from '../../../types/api'

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  new:           { label: 'NEW',          color: 'text-brand-red bg-brand-red/10 border-brand-red/30' },
  investigating: { label: 'INVESTIGATING', color: 'text-brand-amber bg-brand-amber/10 border-brand-amber/30' },
  acknowledged:  { label: 'ACK',          color: 'text-brand-blue bg-brand-blue/10 border-brand-blue/30' },
  resolved:      { label: 'RESOLVED',     color: 'text-brand-green bg-brand-green/10 border-brand-green/30' },
}

interface AlertsTableProps {
  alerts: Alert[]
  selectedId: string | null
  onSelectAlert: (id: string | null) => void
}

interface AlertRowProps {
  alerts: Alert[]
  selectedId: string | null
  onSelectAlert: (id: string | null) => void
}

const ALERT_ROW_HEIGHT = 52

function AlertRow({
  index,
  style,
  alerts,
  selectedId,
  onSelectAlert,
  ariaAttributes,
}: RowComponentProps<AlertRowProps>): React.JSX.Element {
  const alert = alerts[index]
  const isSelected = alert.id === selectedId
  const st = STATUS_CONFIG[alert.status]

  return (
    <div
      {...ariaAttributes}
      style={style}
      onClick={() => onSelectAlert(isSelected ? null : alert.id)}
      className={`grid grid-cols-[90px_minmax(180px,1fr)_130px_130px_110px_90px_56px] gap-2 px-4 border-b border-white/5 cursor-pointer transition-colors group items-center
        ${isSelected
          ? 'bg-brand-blue/10 border-l-2 border-l-brand-blue'
          : 'hover:bg-bg-elevated/60 border-l-2 border-l-transparent'
        }`}
    >
      <div className="flex items-center">
        <ThreatBadge severity={alert.severity} size="sm" />
      </div>
      <div className="flex flex-col justify-center min-w-0">
        <span className="truncate text-sm font-medium leading-tight text-text-primary">{alert.rule}</span>
        <span className="text-xs font-mono text-text-tertiary">{alert.id}</span>
      </div>
      <div className="flex items-center">
        <MonoText value={alert.srcIp ?? 'n/a'} size="sm" color="text-brand-teal" />
      </div>
      <div className="flex flex-col justify-center gap-0.5">
        <MonoText value={alert.dstIp ?? 'n/a'} size="sm" color="text-text-secondary" />
        <span className="text-xs font-mono text-text-tertiary">{alert.host ?? 'n/a'}</span>
      </div>
      <div className="flex items-center">
        <span className="truncate text-xs font-mono text-text-tertiary">
          {alert.timestamp.split(' ')[1] ?? alert.timestamp}
        </span>
      </div>
      <div className="flex items-center">
        <span className={`rounded border px-1.5 py-0.5 text-xs font-medium ${st.color}`}>
          {st.label}
        </span>
      </div>
      <div className="flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="rounded p-1 text-text-tertiary hover:text-brand-blue" aria-label={`More actions for ${alert.id}`}>
          <MoreHorizontal size={13} />
        </button>
      </div>
    </div>
  )
}

export const AlertsTable: React.FC<AlertsTableProps> = ({ alerts, selectedId, onSelectAlert }) => {

  return (
    <div className="table-shell flex min-h-[420px] flex-1 overflow-hidden flex-col min-w-0">
      <div className="table-header-row min-w-[820px] grid grid-cols-[90px_minmax(180px,1fr)_130px_130px_110px_90px_56px] gap-2 shrink-0">
        {['SEVERITY', 'RULE', 'SRC IP', 'DST / HOST', 'TIME', 'STATUS', ''].map((h) => (
          <span key={h} className="truncate text-xs font-medium text-text-tertiary">
            {h}
          </span>
        ))}
      </div>

      <div className="relative min-w-[820px] flex-1 bg-transparent">
        {alerts.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-text-tertiary">
            No alerts match the current filters.
          </div>
        ) : (
          <AutoSizer>
            {({ height, width }: { height?: number; width?: number }) => (
              <List
                defaultHeight={height || 500}
                rowComponent={AlertRow}
                rowCount={alerts.length}
                rowHeight={ALERT_ROW_HEIGHT}
                rowProps={{ alerts, selectedId, onSelectAlert }}
                overscanCount={5}
                className="custom-scrollbar"
                style={{ height: height || 500, width: width || 800 }}
              />
            )}
          </AutoSizer>
        )}
      </div>
    </div>
  )
}

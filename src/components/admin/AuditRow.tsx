import type { CSSProperties } from 'react'
import { ChevronDown, ChevronRight, FileClock } from 'lucide-react'
import type { RowComponentProps } from 'react-window'

import { AUDIT_GRID_COLUMNS, getAuditRowHeight, type AuditRowData } from './auditTableConfig'
import type { AuditLog } from '../../types/api'

function formatAuditTimestamp(value: string): string {
  return value.slice(0, 19).replace('T', ' ')
}

function serializeDetails(details: AuditLog['details'], pretty = false): string {
  if (!details || Object.keys(details).length === 0) {
    return 'No extra details'
  }

  try {
    return JSON.stringify(details, null, pretty ? 2 : 0)
  } catch {
    return 'Details could not be serialized'
  }
}

function DetailsBlock({
  log,
  isExpanded,
  onToggleDetails,
  className = '',
}: {
  log: AuditLog
  isExpanded: boolean
  onToggleDetails: (logId: number) => void
  className?: string
}) {
  const detailsText = serializeDetails(log.details)
  const detailsPreview = detailsText.length > 90 ? `${detailsText.slice(0, 90)}...` : detailsText

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => onToggleDetails(log.id)}
        className="flex w-full items-start gap-1 rounded-sm text-left font-mono text-[10px] leading-4 text-text-tertiary transition-colors hover:text-text-secondary"
        aria-expanded={isExpanded}
        aria-controls={`audit-details-${log.id}`}
      >
        {isExpanded ? (
          <ChevronDown size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronRight size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
        )}
        <span className="min-w-0 break-words">{detailsPreview}</span>
      </button>
      {isExpanded && (
        <pre
          id={`audit-details-${log.id}`}
          className="mt-2 max-h-28 overflow-y-auto whitespace-pre-wrap break-words rounded-md border border-white/10 bg-bg-primary/70 p-2 font-mono text-[10px] leading-4 text-text-secondary"
        >
          {serializeDetails(log.details, true)}
        </pre>
      )}
    </div>
  )
}

function AuditRow({
  index,
  style,
  logs,
  expandedLogIds,
  onToggleDetails,
  ariaAttributes,
}: RowComponentProps<AuditRowData>) {
  const log = logs[index]
  if (!log) {
    return null
  }

  const isExpanded = expandedLogIds.has(log.id)
  const rowStyle: CSSProperties = {
    ...style,
    height: getAuditRowHeight(index, { logs, expandedLogIds, onToggleDetails }),
  }

  return (
    <div
      {...ariaAttributes}
      role="row"
      aria-rowindex={index + 2}
      style={rowStyle}
      className={`${AUDIT_GRID_COLUMNS} items-start gap-4 border-b border-white/10 px-5 py-4 transition-colors hover:bg-bg-tertiary/30`}
    >
      <div role="cell" className="min-w-0">
        <div className="truncate text-xs font-bold text-text-primary">{log.action}</div>
        <div className="mt-1 text-[10px] font-mono text-text-tertiary">#{log.id}</div>
        <DetailsBlock
          log={log}
          isExpanded={isExpanded}
          onToggleDetails={onToggleDetails}
          className="mt-3 lg:hidden"
        />
      </div>

      <div role="cell" className="hidden min-w-0 pt-0.5 text-[10px] font-mono text-text-secondary md:block">
        <div className="truncate">{log.entity_type}</div>
        <div className="mt-1 truncate text-text-tertiary">{log.entity_id ?? 'n/a'}</div>
      </div>

      <div role="cell" className="min-w-0 pt-0.5 text-[10px] font-mono text-text-secondary">
        <span className="block truncate">{log.user_id ?? 'system'}</span>
      </div>

      <div role="cell" className="hidden min-w-0 pt-0.5 lg:block">
        <DetailsBlock log={log} isExpanded={isExpanded} onToggleDetails={onToggleDetails} />
      </div>

      <div role="cell" className="flex min-w-0 items-start gap-2 pt-0.5 text-[10px] font-mono text-text-tertiary">
        <FileClock size={12} className="mt-0.5 shrink-0 text-brand-blue" aria-hidden="true" />
        <span className="truncate">{formatAuditTimestamp(log.created_at)}</span>
      </div>
    </div>
  )
}

export default AuditRow

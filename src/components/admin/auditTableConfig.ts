import { AUDIT_ROW_EXPANDED_HEIGHT, AUDIT_ROW_HEIGHT } from '../../constants/admin'
import type { AuditLog } from '../../types/api'

export const AUDIT_GRID_COLUMNS = 'grid grid-cols-[minmax(130px,1fr)_minmax(110px,0.8fr)_minmax(130px,0.9fr)] md:grid-cols-[minmax(130px,1fr)_minmax(130px,0.9fr)_minmax(110px,0.8fr)_minmax(150px,0.9fr)] lg:grid-cols-[minmax(150px,1fr)_minmax(130px,0.85fr)_minmax(110px,0.75fr)_minmax(220px,1.5fr)_minmax(150px,0.9fr)]'

export interface AuditRowData {
  logs: AuditLog[]
  expandedLogIds: Set<number>
  onToggleDetails: (logId: number) => void
}

export function getAuditRowHeight(index: number, rowProps: AuditRowData): number {
  const log = rowProps.logs[index]
  if (!log) {
    return AUDIT_ROW_HEIGHT
  }

  return rowProps.expandedLogIds.has(log.id) ? AUDIT_ROW_EXPANDED_HEIGHT : AUDIT_ROW_HEIGHT
}

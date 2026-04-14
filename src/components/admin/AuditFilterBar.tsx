import type { FC } from 'react'
import { Search, X } from 'lucide-react'

export type AuditSortField = 'action' | 'created_at'
export type AuditSortDirection = 'asc' | 'desc'

interface AuditFilterBarProps {
  searchValue: string
  actionValue: string
  actionOptions: string[]
  startDate: string
  endDate: string
  resultCount: number
  totalCount: number
  hasActiveFilters: boolean
  onSearchChange: (value: string) => void
  onActionChange: (value: string) => void
  onStartDateChange: (value: string) => void
  onEndDateChange: (value: string) => void
  onReset: () => void
}

const AuditFilterBar: FC<AuditFilterBarProps> = ({
  searchValue,
  actionValue,
  actionOptions,
  startDate,
  endDate,
  resultCount,
  totalCount,
  hasActiveFilters,
  onSearchChange,
  onActionChange,
  onStartDateChange,
  onEndDateChange,
  onReset,
}) => {
  return (
    <div className="border-b border-white/10 p-4">
      <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_180px_150px_150px_auto]">
        <label className="min-w-0">
          <span className="text-[10px] font-mono font-bold uppercase text-text-tertiary">Search</span>
          <span className="relative mt-1 block">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
              aria-hidden="true"
            />
            <input
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              className="field-control w-full pl-9 text-xs"
              placeholder="Action, actor, entity, detail"
              aria-label="Search audit trail"
            />
          </span>
        </label>

        <label>
          <span className="text-[10px] font-mono font-bold uppercase text-text-tertiary">Action</span>
          <select
            value={actionValue}
            onChange={(event) => onActionChange(event.target.value)}
            className="field-control mt-1 w-full text-xs"
            aria-label="Filter audit trail by action"
          >
            <option value="all">All actions</option>
            {actionOptions.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="text-[10px] font-mono font-bold uppercase text-text-tertiary">From</span>
          <input
            type="date"
            value={startDate}
            onChange={(event) => onStartDateChange(event.target.value)}
            className="field-control mt-1 w-full text-xs"
            aria-label="Filter audit trail start date"
          />
        </label>

        <label>
          <span className="text-[10px] font-mono font-bold uppercase text-text-tertiary">To</span>
          <input
            type="date"
            value={endDate}
            onChange={(event) => onEndDateChange(event.target.value)}
            className="field-control mt-1 w-full text-xs"
            aria-label="Filter audit trail end date"
          />
        </label>

        <div className="flex items-end">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasActiveFilters}
            className="action-button-secondary w-full px-3 py-2 text-xs lg:w-auto"
          >
            <X size={12} aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs text-text-tertiary" role="status" aria-live="polite">
        Showing {resultCount} of {totalCount} audit events.
      </p>
    </div>
  )
}

export default AuditFilterBar

import React, { useCallback, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Plug, ScrollText } from 'lucide-react'
import { List } from 'react-window'

import AISettingsPanel from '../../components/admin/AISettingsPanel'
import AuditFilterBar, { type AuditSortDirection, type AuditSortField } from '../../components/admin/AuditFilterBar'
import AuditRow from '../../components/admin/AuditRow'
import { AUDIT_GRID_COLUMNS, getAuditRowHeight, type AuditRowData } from '../../components/admin/auditTableConfig'
import DesktopRuntimePanel from '../../components/admin/DesktopRuntimePanel'
import IntegrationControlPlane from '../../components/admin/IntegrationControlPlane'
import ModuleCard, { ModuleCardSkeleton } from '../../components/admin/ModuleCard'
import SectionHeader from '../../components/admin/SectionHeader'
import EmptyState from '../../components/shared/EmptyState'
import ErrorState from '../../components/shared/ErrorState'
import PageHeader from '../../components/ui/PageHeader'
import StatusPill from '../../components/ui/StatusPill'
import {
  ADMIN_QUERY_STALE_TIME_MS,
  AUDIT_ROW_EXPANDED_HEIGHT,
  AUDIT_ROW_HEIGHT,
  AUDIT_TABLE_MAX_HEIGHT,
} from '../../constants/admin'
import { queryKeys } from '../../lib/queryKeys'
import { api } from '../../services/api'
import { useSOCStore } from '../../store/useSOCStore'
import type { AdminModule, AuditLog } from '../../types/api'

const ALL_ACTIONS_VALUE = 'all'
const EMPTY_MODULES: AdminModule[] = []
const EMPTY_AUDIT_LOGS: AuditLog[] = []
type AdminTab = 'runtime' | 'integrations' | 'ai_providers' | 'threat_intel' | 'notifications' | 'audit'

interface AuditSort {
  field: AuditSortField
  direction: AuditSortDirection
}

interface HeaderStatButtonProps {
  tone: 'neutral' | 'info' | 'success' | 'warning'
  onClick: () => void
  ariaLabel: string
  children: React.ReactNode
}

interface SortHeaderProps {
  field: AuditSortField
  label: string
  sort: AuditSort
  onSort: (field: AuditSortField) => void
}

async function fetchAdminModules(): Promise<AdminModule[]> {
  const response = await api.get<AdminModule[]>('/admin/modules')
  return response.data
}

async function fetchAuditLogs(): Promise<AuditLog[]> {
  const response = await api.get<AuditLog[]>('/admin/audit-logs')
  return response.data
}

function HeaderStatButton({ tone, onClick, ariaLabel, children }: HeaderStatButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="inline-flex"
    >
      <StatusPill tone={tone}>{children}</StatusPill>
    </button>
  )
}

function stringifyAuditDetails(details: AuditLog['details']): string {
  if (!details || Object.keys(details).length === 0) {
    return ''
  }

  try {
    return JSON.stringify(details)
  } catch {
    return ''
  }
}

function buildAuditSearchText(log: AuditLog): string {
  return [
    log.action,
    log.entity_type,
    log.entity_id,
    log.user_id ?? 'system',
    log.created_at,
    stringifyAuditDetails(log.details),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function getDateBoundary(value: string, mode: 'start' | 'end'): number | null {
  if (!value) {
    return null
  }

  const suffix = mode === 'start' ? 'T00:00:00.000' : 'T23:59:59.999'
  const timestamp = Date.parse(`${value}${suffix}`)
  return Number.isNaN(timestamp) ? null : timestamp
}

function compareAuditLogs(first: AuditLog, second: AuditLog, sort: AuditSort): number {
  if (sort.field === 'action') {
    const actionSort = first.action.localeCompare(second.action)
    return sort.direction === 'asc' ? actionSort : -actionSort
  }

  const firstTime = Date.parse(first.created_at)
  const secondTime = Date.parse(second.created_at)
  const timestampSort = Number.isNaN(firstTime) || Number.isNaN(secondTime)
    ? first.created_at.localeCompare(second.created_at)
    : firstTime - secondTime

  return sort.direction === 'asc' ? timestampSort : -timestampSort
}

function filterAuditLogs(
  auditLogs: AuditLog[],
  {
    search,
    action,
    startDate,
    endDate,
    sort,
  }: {
    search: string
    action: string
    startDate: string
    endDate: string
    sort: AuditSort
  }
): AuditLog[] {
  const normalizedSearch = search.trim().toLowerCase()
  const startBoundary = getDateBoundary(startDate, 'start')
  const endBoundary = getDateBoundary(endDate, 'end')

  return auditLogs
    .filter((log) => {
      if (action !== ALL_ACTIONS_VALUE && log.action !== action) {
        return false
      }

      const createdAt = Date.parse(log.created_at)
      if (!Number.isNaN(createdAt) && startBoundary !== null && createdAt < startBoundary) {
        return false
      }
      if (!Number.isNaN(createdAt) && endBoundary !== null && createdAt > endBoundary) {
        return false
      }

      return normalizedSearch.length === 0 || buildAuditSearchText(log).includes(normalizedSearch)
    })
    .sort((first, second) => compareAuditLogs(first, second, sort))
}

function scrollToSection(sectionId: string) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function getSortLabel(sort: AuditSort, field: AuditSortField): string {
  if (sort.field !== field) {
    return 'Sort'
  }
  return sort.direction.toUpperCase()
}

function getSortAria(sort: AuditSort, field: AuditSortField): 'ascending' | 'descending' | 'none' {
  if (sort.field !== field) {
    return 'none'
  }
  return sort.direction === 'asc' ? 'ascending' : 'descending'
}

function SortHeader({ field, label, sort, onSort }: SortHeaderProps) {
  return (
    <div role="columnheader" aria-sort={getSortAria(sort, field)} className="min-w-0">
      <button
        type="button"
        onClick={() => onSort(field)}
        className="flex w-full items-center justify-between gap-2 rounded-sm text-left text-[10px] font-mono font-bold uppercase text-text-tertiary transition-colors hover:text-text-primary"
        aria-label={`Sort audit trail by ${label}`}
      >
        <span>{label}</span>
        <span className="text-[9px]">{getSortLabel(sort, field)}</span>
      </button>
    </div>
  )
}

function AuditLoadingSkeleton() {
  return (
    <div role="status" aria-live="polite" className="p-4">
      <div className="space-y-3">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className={`${AUDIT_GRID_COLUMNS} animate-pulse gap-4 rounded-md border border-white/10 bg-bg-tertiary/30 px-5 py-4`}
          >
            <div>
              <div className="h-3 w-24 rounded bg-white/10" />
              <div className="mt-2 h-2 w-12 rounded bg-white/5" />
            </div>
            <div className="hidden md:block">
              <div className="h-2 w-20 rounded bg-white/10" />
              <div className="mt-2 h-2 w-16 rounded bg-white/5" />
            </div>
            <div className="h-2 w-20 rounded bg-white/10" />
            <div className="hidden lg:block">
              <div className="h-2 w-full rounded bg-white/10" />
              <div className="mt-2 h-2 w-2/3 rounded bg-white/5" />
            </div>
            <div className="h-2 w-24 rounded bg-white/10" />
          </div>
        ))}
      </div>
    </div>
  )
}

const AdminPage: React.FC = () => {
  const agentConfig = useSOCStore((state) => state.agentConfig)
  const quickActions = useSOCStore((state) => state.quickActions)

  const [auditSearch, setAuditSearch] = useState('')
  const [auditAction, setAuditAction] = useState(ALL_ACTIONS_VALUE)
  const [auditStartDate, setAuditStartDate] = useState('')
  const [auditEndDate, setAuditEndDate] = useState('')
  const [auditSort, setAuditSort] = useState<AuditSort>({ field: 'created_at', direction: 'desc' })
  const [expandedAuditLogIds, setExpandedAuditLogIds] = useState<Set<number>>(() => new Set())
  const [activeTab, setActiveTab] = useState<AdminTab>('runtime')

  const modulesQuery = useQuery({
    queryKey: queryKeys.admin.modules,
    queryFn: fetchAdminModules,
    placeholderData: [],
    retry: 2,
    staleTime: ADMIN_QUERY_STALE_TIME_MS,
  })

  const auditLogsQuery = useQuery({
    queryKey: queryKeys.admin.auditLogs,
    queryFn: fetchAuditLogs,
    placeholderData: [],
    retry: 2,
    staleTime: ADMIN_QUERY_STALE_TIME_MS,
  })

  const modules = modulesQuery.data ?? EMPTY_MODULES
  const auditLogs = auditLogsQuery.data ?? EMPTY_AUDIT_LOGS

  const healthyModules = useMemo(
    () => modules.filter((module) => module.enabled && module.status === 'ok').length,
    [modules]
  )

  const actionOptions = useMemo(
    () => Array.from(new Set(auditLogs.map((log) => log.action))).sort((first, second) => first.localeCompare(second)),
    [auditLogs]
  )

  const filteredAuditLogs = useMemo(
    () => filterAuditLogs(auditLogs, {
      search: auditSearch,
      action: auditAction,
      startDate: auditStartDate,
      endDate: auditEndDate,
      sort: auditSort,
    }),
    [auditAction, auditEndDate, auditLogs, auditSearch, auditSort, auditStartDate]
  )

  const hasAuditFilters = auditSearch.trim().length > 0
    || auditAction !== ALL_ACTIONS_VALUE
    || auditStartDate.length > 0
    || auditEndDate.length > 0

  const toggleAuditDetails = useCallback((logId: number) => {
    setExpandedAuditLogIds((current) => {
      const next = new Set(current)
      if (next.has(logId)) {
        next.delete(logId)
      } else {
        next.add(logId)
      }
      return next
    })
  }, [])

  const resetAuditFilters = useCallback(() => {
    setAuditSearch('')
    setAuditAction(ALL_ACTIONS_VALUE)
    setAuditStartDate('')
    setAuditEndDate('')
  }, [])

  const handleAuditSort = useCallback((field: AuditSortField) => {
    setAuditSort((current) => ({
      field,
      direction: current.field === field && current.direction === 'asc' ? 'desc' : 'asc',
    }))
  }, [])

  const auditRowProps = useMemo<AuditRowData>(() => ({
    logs: filteredAuditLogs,
    expandedLogIds: expandedAuditLogIds,
    onToggleDetails: toggleAuditDetails,
  }), [expandedAuditLogIds, filteredAuditLogs, toggleAuditDetails])

  const auditViewportHeight = useMemo(() => {
    const totalHeight = filteredAuditLogs.reduce(
      (height, log) => height + (expandedAuditLogIds.has(log.id) ? AUDIT_ROW_EXPANDED_HEIGHT : AUDIT_ROW_HEIGHT),
      0
    )
    return Math.min(AUDIT_TABLE_MAX_HEIGHT, Math.max(AUDIT_ROW_HEIGHT, totalHeight))
  }, [expandedAuditLogIds, filteredAuditLogs])

  const moduleHealthTone: 'neutral' | 'info' | 'success' | 'warning' = modules.length === 0
    ? 'neutral'
    : healthyModules === modules.length
      ? 'success'
      : 'warning'

  return (
    <div
      aria-label="Control Plane dashboard"
      className="density-compact space-y-6 animate-in slide-in-from-bottom-4 duration-700"
    >
      <PageHeader
        title="Control Plane"
        eyebrow="Administration"
        description="Review desktop runtime health, integration status, AI settings, and the latest administrative activity."
        actions={(
          <>
            <HeaderStatButton
              tone="info"
              onClick={() => scrollToSection('audit-section')}
              ariaLabel="Jump to the audit trail"
            >
              {auditLogs.length} audit events
            </HeaderStatButton>
            <HeaderStatButton
              tone={moduleHealthTone}
              onClick={() => scrollToSection('integration-modules-section')}
              ariaLabel="Jump to integration module health"
            >
              {healthyModules}/{modules.length} healthy
            </HeaderStatButton>
            <HeaderStatButton
              tone="neutral"
              onClick={() => scrollToSection('ai-settings-section')}
              ariaLabel="Jump to AI session settings"
            >
              AI model {agentConfig.model}
            </HeaderStatButton>
          </>
        )}
      />

      <div className="flex flex-wrap items-center gap-2 rounded-md border border-white/10 bg-bg-secondary/70 p-2">
        <button type="button" onClick={() => setActiveTab('runtime')} className={`action-button-secondary px-3 py-1.5 text-xs ${activeTab === 'runtime' ? 'border-brand-blue/40 text-brand-blue' : ''}`}>Runtime</button>
        <button type="button" onClick={() => setActiveTab('integrations')} className={`action-button-secondary px-3 py-1.5 text-xs ${activeTab === 'integrations' ? 'border-brand-blue/40 text-brand-blue' : ''}`}>Integrations</button>
        <button type="button" onClick={() => setActiveTab('ai_providers')} className={`action-button-secondary px-3 py-1.5 text-xs ${activeTab === 'ai_providers' ? 'border-brand-blue/40 text-brand-blue' : ''}`}>AI Providers</button>
        <button type="button" onClick={() => setActiveTab('threat_intel')} className={`action-button-secondary px-3 py-1.5 text-xs ${activeTab === 'threat_intel' ? 'border-brand-blue/40 text-brand-blue' : ''}`}>Threat Intel</button>
        <button type="button" onClick={() => setActiveTab('notifications')} className={`action-button-secondary px-3 py-1.5 text-xs ${activeTab === 'notifications' ? 'border-brand-blue/40 text-brand-blue' : ''}`}>Notifications</button>
        <button type="button" onClick={() => setActiveTab('audit')} className={`action-button-secondary px-3 py-1.5 text-xs ${activeTab === 'audit' ? 'border-brand-blue/40 text-brand-blue' : ''}`}>Audit Trail</button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-5 space-y-6">
          {activeTab !== 'audit' && <DesktopRuntimePanel />}
          {activeTab !== 'audit' && <IntegrationControlPlane />}

          {activeTab !== 'audit' && <section
            id="integration-modules-section"
            className="overflow-hidden rounded-md border border-white/10 bg-bg-secondary/90"
          >
            <SectionHeader
              icon={Plug}
              title="Integration Modules"
              subtitle="Optional services"
              badge={<span className="text-xs text-text-tertiary">{modules.length} reported</span>}
            />

            <div className="p-4 space-y-3">
              {modulesQuery.isLoading && (
                <>
                  <ModuleCardSkeleton />
                  <ModuleCardSkeleton />
                </>
              )}

              {!modulesQuery.isLoading && modulesQuery.isError && (
                <ErrorState
                  title="Integration modules could not be loaded"
                  error={modulesQuery.error}
                  onRetry={() => { void modulesQuery.refetch() }}
                />
              )}

              {!modulesQuery.isLoading && !modulesQuery.isError && modules.length === 0 && (
                <EmptyState
                  icon={Plug}
                  title="No modules reported"
                  description="The backend did not return any integration modules for this runtime."
                />
              )}

              {!modulesQuery.isLoading && !modulesQuery.isError && modules.map((module) => (
                <ModuleCard key={module.id} module={module} />
              ))}
            </div>
          </section>}

          {activeTab === 'runtime' && <AISettingsPanel agentConfig={agentConfig} quickActions={quickActions} />}
        </div>

        {(activeTab === 'audit' || activeTab === 'runtime') && <section
          id="audit-section"
          className="col-span-12 overflow-hidden rounded-md border border-white/10 bg-bg-secondary/90 xl:col-span-7"
        >
          <SectionHeader
            icon={ScrollText}
            title="Audit Trail"
            subtitle="Latest administrative activity"
            iconClassName="text-brand-amber"
            badge={<span className="text-xs text-text-tertiary">{filteredAuditLogs.length} visible</span>}
          />

          {!auditLogsQuery.isLoading && !auditLogsQuery.isError && (
            <AuditFilterBar
              searchValue={auditSearch}
              actionValue={auditAction}
              actionOptions={actionOptions}
              startDate={auditStartDate}
              endDate={auditEndDate}
              resultCount={filteredAuditLogs.length}
              totalCount={auditLogs.length}
              hasActiveFilters={hasAuditFilters}
              onSearchChange={setAuditSearch}
              onActionChange={setAuditAction}
              onStartDateChange={setAuditStartDate}
              onEndDateChange={setAuditEndDate}
              onReset={resetAuditFilters}
            />
          )}

          {auditLogsQuery.isLoading && <AuditLoadingSkeleton />}

          {!auditLogsQuery.isLoading && auditLogsQuery.isError && (
            <div className="p-4">
              <ErrorState
                title="Audit trail could not be loaded"
                error={auditLogsQuery.error}
                onRetry={() => { void auditLogsQuery.refetch() }}
              />
            </div>
          )}

          {!auditLogsQuery.isLoading && !auditLogsQuery.isError && filteredAuditLogs.length === 0 && (
            <div className="p-4">
              <EmptyState
                icon={AlertTriangle}
                title={hasAuditFilters ? 'No matching audit events' : 'No audit events recorded'}
                description={
                  hasAuditFilters
                    ? 'Adjust or clear the filters to broaden the audit trail.'
                    : 'Create or update an admin user to record the first administrative event.'
                }
                action={hasAuditFilters ? (
                  <button type="button" onClick={resetAuditFilters} className="action-button-secondary px-3 py-1.5 text-xs">
                    Clear filters
                  </button>
                ) : null}
              />
            </div>
          )}

          {!auditLogsQuery.isLoading && !auditLogsQuery.isError && filteredAuditLogs.length > 0 && (
            <div className="overflow-x-auto">
              <div
                role="table"
                aria-label="Audit Trail"
                aria-rowcount={filteredAuditLogs.length + 1}
                className="min-w-0"
              >
                <div role="rowgroup" className="border-b border-white/10 bg-bg-tertiary/40 px-5 py-3">
                  <div
                    role="row"
                    className={`${AUDIT_GRID_COLUMNS} gap-4 text-[10px] font-mono font-bold uppercase text-text-tertiary`}
                  >
                    <SortHeader field="action" label="Action" sort={auditSort} onSort={handleAuditSort} />
                    <div role="columnheader" className="hidden min-w-0 md:block">Entity</div>
                    <div role="columnheader" className="min-w-0">Actor</div>
                    <div role="columnheader" className="hidden min-w-0 lg:block">Details</div>
                    <SortHeader field="created_at" label="Timestamp" sort={auditSort} onSort={handleAuditSort} />
                  </div>
                </div>

                <List
                  defaultHeight={auditViewportHeight}
                  rowComponent={AuditRow}
                  rowCount={filteredAuditLogs.length}
                  rowHeight={getAuditRowHeight}
                  rowProps={auditRowProps}
                  overscanCount={8}
                  role="rowgroup"
                  className="custom-scrollbar"
                  style={{ height: auditViewportHeight, width: '100%' }}
                />
              </div>
            </div>
          )}
        </section>}
      </div>
    </div>
  )
}

export default AdminPage

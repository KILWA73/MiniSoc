# Admin Page Full Code Source

## src/pages/mvp/AdminPage.tsx

```tsx
import React, { useCallback, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Plug, ScrollText } from 'lucide-react'
import { List } from 'react-window'

import AISettingsPanel from '../../components/admin/AISettingsPanel'
import AuditFilterBar, { type AuditSortDirection, type AuditSortField } from '../../components/admin/AuditFilterBar'
import AuditRow from '../../components/admin/AuditRow'
import { AUDIT_GRID_COLUMNS, getAuditRowHeight, type AuditRowData } from '../../components/admin/auditTableConfig'
import DesktopRuntimePanel from '../../components/admin/DesktopRuntimePanel'
import ModuleCard, { ModuleCardSkeleton } from '../../components/admin/ModuleCard'
import SectionHeader from '../../components/admin/SectionHeader'
import EmptyState from '../../components/shared/EmptyState'
import ErrorState from '../../components/shared/ErrorState'
import PageHeader from '../../components/ui/PageHeader'
import {
  ADMIN_QUERY_STALE_TIME_MS,
  AUDIT_ROW_EXPANDED_HEIGHT,
  AUDIT_ROW_HEIGHT,
  AUDIT_TABLE_MAX_HEIGHT,
} from '../../constants/admin'
import { api } from '../../services/api'
import { useSOCStore } from '../../store/useSOCStore'
import type { AdminModule, AuditLog } from '../../types/api'

const ALL_ACTIONS_VALUE = 'all'
const EMPTY_MODULES: AdminModule[] = []
const EMPTY_AUDIT_LOGS: AuditLog[] = []

type HeaderBadgeTone = 'neutral' | 'info' | 'success' | 'warning'

interface AuditSort {
  field: AuditSortField
  direction: AuditSortDirection
}

interface HeaderStatButtonProps {
  tone: HeaderBadgeTone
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

const HEADER_BADGE_TONE_CLASSES: Record<HeaderBadgeTone, string> = {
  neutral: 'border-white/10 bg-white/[0.03] text-text-secondary hover:border-white/20',
  info: 'border-brand-blue/30 bg-brand-blue/10 text-brand-blue hover:bg-brand-blue/15',
  success: 'border-brand-green/30 bg-brand-green/10 text-brand-green hover:bg-brand-green/15',
  warning: 'border-brand-amber/30 bg-brand-amber/10 text-brand-amber hover:bg-brand-amber/15',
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
      className={`inline-flex min-h-7 items-center rounded border px-2.5 py-1 text-xs font-medium transition-colors ${HEADER_BADGE_TONE_CLASSES[tone]}`}
    >
      {children}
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

  const modulesQuery = useQuery({
    queryKey: ['admin-modules'],
    queryFn: fetchAdminModules,
    placeholderData: [],
    retry: 2,
    staleTime: ADMIN_QUERY_STALE_TIME_MS,
  })

  const auditLogsQuery = useQuery({
    queryKey: ['admin-audit-logs'],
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

  const moduleHealthTone: HeaderBadgeTone = modules.length === 0
    ? 'neutral'
    : healthyModules === modules.length
      ? 'success'
      : 'warning'

  return (
    <div
      aria-label="Control Plane dashboard"
      className="space-y-6 animate-in slide-in-from-bottom-4 duration-700"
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

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-5 space-y-6">
          <DesktopRuntimePanel />

          <section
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
          </section>

          <AISettingsPanel agentConfig={agentConfig} quickActions={quickActions} />
        </div>

        <section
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
        </section>
      </div>
    </div>
  )
}

export default AdminPage

```

## src/routes/AppRouter.tsx

```tsx
import React from 'react'
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout'
import AuthGuard from './AuthGuard'
import DesktopSetupGuard from './DesktopSetupGuard'
import RoleGuard from './RoleGuard'
import { isDesktopApp } from '../lib/runtime'

const Dashboard = React.lazy(() => import('../pages/mvp/DashboardPage'))
const AIAnalyst = React.lazy(() => import('../pages/mvp/AIAnalystPage'))
const AlertsList = React.lazy(() => import('../pages/mvp/AlertsPage'))
const IncidentsPage = React.lazy(() => import('../pages/mvp/IncidentsPage'))
const UsersPage = React.lazy(() => import('../pages/mvp/UsersPage'))
const AdminPage = React.lazy(() => import('../pages/mvp/AdminPage'))
const DesktopSetupPage = React.lazy(() => import('../pages/DesktopSetupPage'))
import LoginPage from '../pages/LoginPage'

const RouteFallback = () => (
  <div className="flex h-full items-center justify-center text-sm font-medium text-brand-blue">
    Loading secure module...
  </div>
)

const AppRouter: React.FC = () => {
  const Router = isDesktopApp() ? HashRouter : BrowserRouter

  return (
    <Router>
      <Routes>
        <Route element={<DesktopSetupGuard />}>
          <Route path="/setup" element={<React.Suspense fallback={<RouteFallback />}><DesktopSetupPage /></React.Suspense>} />
          <Route path="/login" element={<LoginPage />} />
          
          <Route element={<AuthGuard />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<React.Suspense fallback={<RouteFallback />}><Dashboard /></React.Suspense>} />
              <Route path="/alerts" element={<React.Suspense fallback={<RouteFallback />}><AlertsList /></React.Suspense>} />
              <Route path="/incidents" element={<React.Suspense fallback={<RouteFallback />}><IncidentsPage /></React.Suspense>} />
              <Route element={<RoleGuard allowedRoles={['admin', 'analyst']} />}>
                <Route path="/ai" element={<React.Suspense fallback={<RouteFallback />}><AIAnalyst /></React.Suspense>} />
              </Route>
              
              {/* Admin-only Routes */}
              <Route element={<RoleGuard allowedRoles={['admin']} />}>
                <Route path="/users" element={<React.Suspense fallback={<RouteFallback />}><UsersPage /></React.Suspense>} />
                <Route path="/admin" element={<React.Suspense fallback={<RouteFallback />}><AdminPage /></React.Suspense>} />
              </Route>

              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>
        </Route>
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  )
}

export default AppRouter

```

## src/config/navigation.ts

```ts
import type { ElementType } from 'react'
import {
  Bot,
  LayoutDashboard,
  Layers3,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react'

import type { UserRole } from '../types/api'

export interface AppNavItem {
  id: string
  path: string
  label: string
  description: string
  icon: ElementType
  roles?: readonly UserRole[]
}

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  {
    id: 'dashboard',
    path: '/dashboard',
    label: 'Dashboard',
    description: 'Security posture and triage summary',
    icon: LayoutDashboard,
  },
  {
    id: 'alerts',
    path: '/alerts',
    label: 'Alerts',
    description: 'Live queue and alert actions',
    icon: ShieldAlert,
  },
  {
    id: 'incidents',
    path: '/incidents',
    label: 'Incidents',
    description: 'Incident workflow and analyst notes',
    icon: Layers3,
  },
  {
    id: 'ai',
    path: '/ai',
    label: 'AI Analyst',
    description: 'Contextual investigation support',
    icon: Bot,
    roles: ['admin', 'analyst'],
  },
  {
    id: 'users',
    path: '/users',
    label: 'Users',
    description: 'Operator identities and RBAC',
    icon: Users,
    roles: ['admin'],
  },
  {
    id: 'admin',
    path: '/admin',
    label: 'Admin',
    description: 'Runtime health and audit activity',
    icon: Settings,
    roles: ['admin'],
  },
]

export function canAccessNavItem(item: AppNavItem, role?: UserRole | null): boolean {
  return !item.roles || Boolean(role && item.roles.includes(role))
}

export function getNavigationItems(role?: UserRole | null): AppNavItem[] {
  return APP_NAV_ITEMS.filter((item) => canAccessNavItem(item, role))
}

export function getNavigationItemByPath(pathname: string, role?: UserRole | null): AppNavItem | undefined {
  const firstSegment = pathname === '/' ? 'dashboard' : pathname.split('/').filter(Boolean)[0]
  return getNavigationItems(role).find((item) => item.id === firstSegment)
}

```

## src/components/admin/DesktopRuntimePanel.tsx

```tsx
import React, { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Bot, Database, HardDriveDownload, LockKeyhole, RefreshCw, ServerCog } from 'lucide-react'

import { loadDesktopConfig, saveDesktopConfig } from '../../lib/desktopConfig'
import { api } from '../../services/api'
import type { DesktopConfigInput, RuntimeStatus } from '../../types/api'

type FormState = DesktopConfigInput

const fieldClassName =
  'field-control w-full font-mono text-xs'

const DesktopRuntimePanel: React.FC = () => {
  const queryClient = useQueryClient()
  const [formState, setFormState] = useState<FormState | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  const { data: runtimeStatus } = useQuery({
    queryKey: ['runtime-status'],
    queryFn: async () => {
      const response = await api.get<RuntimeStatus>('/runtime/status')
      return response.data
    },
    staleTime: 30_000,
  })

  const { data: desktopConfig, isLoading } = useQuery({
    queryKey: ['admin-desktop-config'],
    queryFn: loadDesktopConfig,
  })

  useEffect(() => {
    if (!desktopConfig) {
      return
    }

    setFormState({
      default_ai_model: desktopConfig.default_ai_model,
      open_search_host: desktopConfig.open_search_host,
      open_search_port: desktopConfig.open_search_port,
      open_search_use_ssl: desktopConfig.open_search_use_ssl,
      open_search_verify_certs: desktopConfig.open_search_verify_certs,
      open_search_ssl_assert_hostname: desktopConfig.open_search_ssl_assert_hostname,
      open_search_ssl_show_warn: desktopConfig.open_search_ssl_show_warn ?? false,
      open_search_timeout_seconds: desktopConfig.open_search_timeout_seconds,
      wazuh_manager_url: desktopConfig.wazuh_manager_url,
      wazuh_api_username: desktopConfig.wazuh_api_username ?? '',
      wazuh_api_password: '',
      wazuh_api_verify_ssl: desktopConfig.wazuh_api_verify_ssl ?? true,
      wazuh_api_timeout_seconds: desktopConfig.wazuh_api_timeout_seconds ?? 5,
      ollama_base_url: desktopConfig.ollama_base_url,
      groq_api_key: '',
      gemini_api_key: '',
      demo_admin_password: '',
      setup_completed: desktopConfig.setup_completed ?? true,
    })
  }, [desktopConfig])

  const handleInputChange = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setFormState((current) => {
      if (!current) {
        return current
      }
      return { ...current, [key]: value }
    })
  }

  const resetForm = () => {
    if (!desktopConfig) {
      return
    }

    setSaveError('')
    setSaveMessage('')
    setFormState({
      default_ai_model: desktopConfig.default_ai_model,
      open_search_host: desktopConfig.open_search_host,
      open_search_port: desktopConfig.open_search_port,
      open_search_use_ssl: desktopConfig.open_search_use_ssl,
      open_search_verify_certs: desktopConfig.open_search_verify_certs,
      open_search_ssl_assert_hostname: desktopConfig.open_search_ssl_assert_hostname,
      open_search_ssl_show_warn: desktopConfig.open_search_ssl_show_warn ?? false,
      open_search_timeout_seconds: desktopConfig.open_search_timeout_seconds,
      wazuh_manager_url: desktopConfig.wazuh_manager_url,
      wazuh_api_username: desktopConfig.wazuh_api_username ?? '',
      wazuh_api_password: '',
      wazuh_api_verify_ssl: desktopConfig.wazuh_api_verify_ssl ?? true,
      wazuh_api_timeout_seconds: desktopConfig.wazuh_api_timeout_seconds ?? 5,
      ollama_base_url: desktopConfig.ollama_base_url,
      groq_api_key: '',
      gemini_api_key: '',
      demo_admin_password: '',
      setup_completed: desktopConfig.setup_completed ?? true,
    })
  }

  const saveConfig = async () => {
    if (!formState) {
      return
    }

    setIsSaving(true)
    setSaveError('')
    setSaveMessage('')

    try {
      await saveDesktopConfig(formState)
      setSaveMessage('Desktop settings were saved through the secure runtime channel and the local backend was restarted automatically.')
      setFormState((current) =>
        current
          ? {
              ...current,
              groq_api_key: '',
              gemini_api_key: '',
              wazuh_api_password: '',
              demo_admin_password: '',
            }
          : current
      )
      await queryClient.invalidateQueries({ queryKey: ['admin-desktop-config'] })
      await queryClient.invalidateQueries({ queryKey: ['runtime-status'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-modules'] })
    } catch (error: any) {
      setSaveError(error?.message || error.response?.data?.detail || 'Unable to save desktop settings.')
    } finally {
      setIsSaving(false)
    }
  }

  const badgeClassName = runtimeStatus?.degraded
    ? 'border border-amber-400/20 bg-amber-400/10 text-amber-200'
    : 'border border-brand-green/20 bg-brand-green/10 text-brand-green'

  return (
    <section className="overflow-hidden rounded-md border border-white/10 bg-bg-secondary/90">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-bg-tertiary/50 p-4">
        <div className="flex items-center gap-2">
          <ServerCog size={16} className="text-brand-blue" />
          <h3 className="text-lg font-display font-semibold text-text-primary">
            Desktop Runtime
          </h3>
        </div>
        <span className={`rounded px-2 py-1 text-xs font-medium ${badgeClassName}`}>
          {runtimeStatus?.mode ?? 'desktop'} // {runtimeStatus?.database ?? 'unknown'}
        </span>
      </div>

      <div className="p-5 space-y-5">
        {isLoading && <div className="text-sm text-text-tertiary">Loading desktop runtime settings...</div>}

        {!isLoading && desktopConfig?.desktop_enabled === false && (
          <div className="rounded-md border border-white/10 bg-bg-tertiary/40 p-4">
            <div className="text-sm font-semibold text-text-primary">Desktop settings are unavailable in web mode.</div>
            <p className="mt-2 text-sm leading-relaxed text-text-tertiary">
              Web development mode uses environment files and service startup commands directly. Launch MiniSOC through
              Electron to use the self-contained desktop runtime.
            </p>
          </div>
        )}

        {!isLoading && desktopConfig?.desktop_enabled && formState && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="rounded-md border border-white/10 bg-bg-tertiary/40 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-text-tertiary">
                  <Database size={12} />
                  Local Runtime
                </div>
                <div className="mt-2 text-sm font-bold text-text-primary uppercase">{runtimeStatus?.database ?? 'sqlite'}</div>
                <div className="mt-2 text-[10px] font-mono text-text-tertiary">
                  Seeded admin: {desktopConfig.seeded_admin_email}
                </div>
              </div>

              <div className="rounded-md border border-white/10 bg-bg-tertiary/40 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-text-tertiary">
                  <Bot size={12} />
                  AI Default
                </div>
                <div className="mt-2 text-sm font-bold text-text-primary uppercase">{desktopConfig.default_ai_model}</div>
                <div className="mt-2 text-[10px] font-mono text-text-tertiary">
                  Config source: {runtimeStatus?.config_source ?? 'electron-secure-config'}
                </div>
              </div>

              <div className="rounded-md border border-white/10 bg-bg-tertiary/40 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-text-tertiary">
                  <LockKeyhole size={12} />
                  Secret Storage
                </div>
                <div className="mt-2 text-sm font-bold text-text-primary uppercase">
                  {desktopConfig.secrets_protected ? 'protected' : 'unprotected'}
                </div>
                <div className="mt-2 text-[10px] font-mono text-text-tertiary">
                  {desktopConfig.setup_completed ? 'Setup complete' : 'Setup pending'}
                </div>
              </div>

              <div className="rounded-md border border-white/10 bg-bg-tertiary/40 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-text-tertiary">
                  <HardDriveDownload size={12} />
                  Runtime Files
                </div>
                <div className="mt-2 text-[10px] font-mono text-brand-blue break-all">{desktopConfig.config_path}</div>
                <div className="mt-2 text-[10px] font-mono text-text-tertiary break-all">{desktopConfig.backend_log_path}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">Default AI Model</label>
                  <select
                    value={formState.default_ai_model}
                    onChange={(event) =>
                      handleInputChange('default_ai_model', event.target.value as FormState['default_ai_model'])
                    }
                    className={`${fieldClassName} mt-2`}
                  >
                    <option value="groq">Groq</option>
                    <option value="gemini">Gemini</option>
                    <option value="ollama">Ollama</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">Rotate Admin Password</label>
                  <input
                    type="password"
                    value={formState.demo_admin_password ?? ''}
                    onChange={(event) => handleInputChange('demo_admin_password', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                    placeholder={
                      desktopConfig.demo_admin_password_configured
                        ? 'Leave blank to keep the current password'
                        : 'Required'
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_120px]">
                  <div>
                    <label className="text-[10px] font-mono uppercase text-text-tertiary">OpenSearch Host</label>
                    <input
                      value={formState.open_search_host}
                      onChange={(event) => handleInputChange('open_search_host', event.target.value)}
                      className={`${fieldClassName} mt-2`}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-text-tertiary">Port</label>
                    <input
                      type="number"
                      value={formState.open_search_port}
                      onChange={(event) => handleInputChange('open_search_port', Number(event.target.value))}
                      className={`${fieldClassName} mt-2`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_140px]">
                  <div>
                    <label className="text-[10px] font-mono uppercase text-text-tertiary">Wazuh Manager URL</label>
                    <input
                      value={formState.wazuh_manager_url}
                      onChange={(event) => handleInputChange('wazuh_manager_url', event.target.value)}
                      className={`${fieldClassName} mt-2`}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-text-tertiary">Wazuh Timeout (s)</label>
                    <input
                      type="number"
                      min={0.5}
                      max={30}
                      step={0.5}
                      value={formState.wazuh_api_timeout_seconds}
                      onChange={(event) => handleInputChange('wazuh_api_timeout_seconds', Number(event.target.value))}
                      className={`${fieldClassName} mt-2`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="flex items-center gap-2 rounded border border-white/10 bg-bg-secondary/30 px-3 py-2 text-[10px] font-mono uppercase text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.open_search_use_ssl}
                      onChange={(event) => handleInputChange('open_search_use_ssl', event.target.checked)}
                    />
                    SSL
                  </label>
                  <label className="flex items-center gap-2 rounded border border-white/10 bg-bg-secondary/30 px-3 py-2 text-[10px] font-mono uppercase text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.open_search_verify_certs}
                      onChange={(event) => handleInputChange('open_search_verify_certs', event.target.checked)}
                    />
                    Verify Certs
                  </label>
                  <label className="flex items-center gap-2 rounded border border-white/10 bg-bg-secondary/30 px-3 py-2 text-[10px] font-mono uppercase text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.open_search_ssl_assert_hostname}
                      onChange={(event) =>
                        handleInputChange('open_search_ssl_assert_hostname', event.target.checked)
                      }
                    />
                    Assert Hostname
                  </label>
                  <label className="flex items-center gap-2 rounded border border-white/10 bg-bg-secondary/30 px-3 py-2 text-[10px] font-mono uppercase text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.open_search_ssl_show_warn}
                      onChange={(event) =>
                        handleInputChange('open_search_ssl_show_warn', event.target.checked)
                      }
                    />
                    SSL Warnings
                  </label>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">Ollama Base URL</label>
                  <input
                    value={formState.ollama_base_url}
                    onChange={(event) => handleInputChange('ollama_base_url', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">
                    Wazuh API Username {(desktopConfig.wazuh_api_username ?? '') ? '(configured)' : '(optional)'}
                  </label>
                  <input
                    value={formState.wazuh_api_username}
                    onChange={(event) => handleInputChange('wazuh_api_username', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                    placeholder="Optional"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">
                    Wazuh API Password {desktopConfig.wazuh_api_password_configured ? '(configured)' : '(optional)'}
                  </label>
                  <input
                    type="password"
                    value={formState.wazuh_api_password ?? ''}
                    placeholder={
                      desktopConfig.wazuh_api_password_configured
                        ? 'Enter a new value to replace the current password'
                        : 'Optional'
                    }
                    onChange={(event) => handleInputChange('wazuh_api_password', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">
                    Groq API Key {desktopConfig.groq_api_key_configured ? '(configured)' : '(optional)'}
                  </label>
                  <input
                    type="password"
                    value={formState.groq_api_key ?? ''}
                    placeholder={
                      desktopConfig.groq_api_key_configured
                        ? 'Enter a new value to replace the current key'
                        : 'Optional'
                    }
                    onChange={(event) => handleInputChange('groq_api_key', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">
                    Gemini API Key {desktopConfig.gemini_api_key_configured ? '(configured)' : '(optional)'}
                  </label>
                  <input
                    type="password"
                    value={formState.gemini_api_key ?? ''}
                    placeholder={
                      desktopConfig.gemini_api_key_configured
                        ? 'Enter a new value to replace the current key'
                        : 'Optional'
                    }
                    onChange={(event) => handleInputChange('gemini_api_key', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex items-center gap-2 rounded border border-white/10 bg-bg-secondary/30 px-3 py-2 text-[10px] font-mono uppercase text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.wazuh_api_verify_ssl}
                      onChange={(event) => handleInputChange('wazuh_api_verify_ssl', event.target.checked)}
                    />
                    Wazuh SSL
                  </label>
                  <label className="flex items-center gap-2 rounded border border-brand-green/20 bg-brand-green/5 px-3 py-2 text-[10px] font-mono uppercase text-brand-green">
                    <input checked={desktopConfig.secrets_protected ?? false} readOnly type="checkbox" />
                    Protected
                  </label>
                </div>

                <div className="rounded-md border border-brand-blue/20 bg-brand-blue/5 p-4">
                  <div className="text-xs font-medium text-brand-blue">Secure desktop runtime</div>
                  <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                    Desktop configuration changes are written through Electron and sensitive values are encrypted at rest
                    when the OS supports it (see docs/security/desktop-security.md). The local backend still receives secrets via
                    environment variables. MiniSOC restarts its embedded backend automatically after you save.
                  </p>
                </div>
              </div>
            </div>

            {saveError && (
              <div className="rounded border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-[10px] font-mono text-brand-red">
                {saveError}
              </div>
            )}

            {saveMessage && (
              <div className="rounded border border-brand-green/30 bg-brand-green/10 px-4 py-3 text-[10px] font-mono text-brand-green">
                {saveMessage}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="action-button-secondary"
              >
                Reset Form
              </button>
              <button
                type="button"
                onClick={saveConfig}
                disabled={isSaving}
                className="action-button-primary"
              >
                <RefreshCw size={12} className={isSaving ? 'animate-spin' : ''} />
                {isSaving ? 'Applying' : 'Save Desktop Settings'}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default DesktopRuntimePanel

```

## backend/app/api/routes/admin.py

```py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps.roles import require_role
from app.api.routes.auth import read_current_user
from app.core.database import get_db
from app.schemas.admin import AdminModuleResponse, AdminUserCreate, AdminUserResponse, AdminUserUpdate, AuditLogResponse
from app.schemas.runtime import DesktopConfigResponse, DesktopConfigUpdate
from app.services import admin_service

router = APIRouter()


@router.get("/modules", response_model=list[AdminModuleResponse], dependencies=[Depends(require_role(["admin"]))])
def get_admin_modules():
    return admin_service.list_modules()


@router.get("/users", response_model=list[AdminUserResponse], dependencies=[Depends(require_role(["admin"]))])
def get_users(db: Session = Depends(get_db)):
    return admin_service.list_users(db)


@router.post("/users", response_model=AdminUserResponse, dependencies=[Depends(require_role(["admin"]))])
def create_user(
    payload: AdminUserCreate,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    return admin_service.create_user(
        db,
        email=payload.email,
        full_name=payload.full_name,
        role_name=payload.role,
        password=payload.password,
        actor_id=current_user["id"],
    )


@router.patch("/users/{user_id}", response_model=AdminUserResponse, dependencies=[Depends(require_role(["admin"]))])
def update_user(
    user_id: str,
    payload: AdminUserUpdate,
    current_user: dict[str, str] = Depends(read_current_user),
    db: Session = Depends(get_db),
):
    return admin_service.update_user(
        db,
        user_id=user_id,
        full_name=payload.full_name,
        role_name=payload.role,
        is_active=payload.is_active,
        password=payload.password,
        actor_id=current_user["id"],
    )


@router.get("/audit-logs", response_model=list[AuditLogResponse], dependencies=[Depends(require_role(["admin"]))])
def get_audit_logs(db: Session = Depends(get_db)):
    return admin_service.list_audit_logs(db)


@router.get("/desktop-config", response_model=DesktopConfigResponse, dependencies=[Depends(require_role(["admin"]))])
def get_desktop_config():
    return admin_service.get_desktop_config()


@router.put("/desktop-config", response_model=DesktopConfigResponse, dependencies=[Depends(require_role(["admin"]))])
def update_desktop_config(payload: DesktopConfigUpdate):
    return admin_service.update_desktop_config(payload=payload.model_dump())

```

## backend/app/api/routes/runtime.py

```py
from fastapi import APIRouter, Depends

from app.api.routes.auth import read_current_user
from app.schemas.runtime import RuntimeStatusResponse
from app.services import runtime_service

router = APIRouter()


@router.get("/status", response_model=RuntimeStatusResponse, dependencies=[Depends(read_current_user)])
def get_runtime_status():
    return runtime_service.get_runtime_status()

```


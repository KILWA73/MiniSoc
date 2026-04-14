import React, { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Download, Search, X } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import { AlertsTable } from '../../features/alerts/components/AlertsTable'
import { AlertDetailPanel } from '../../features/alerts/components/AlertDetailPanel'
import PageHeader from '../../components/ui/PageHeader'
import StatusPill from '../../components/ui/StatusPill'
import { useRuntimeStatus } from '../../hooks/useRuntimeStatus'
import { invalidateAlertsState, invalidateDashboardState, invalidateIncidentsState } from '../../lib/queryInvalidation'
import { queryKeys } from '../../lib/queryKeys'
import { api } from '../../services/api'
import { useAuthStore } from '../../store/useAuthStore'
import type { Alert, AlertStatus, Severity } from '../../types/api'
import { SEVERITY_COLORS, SEVERITY_RGBA } from '../../theme/severity'

const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low']
const CSV_FORMULA_PREFIX = /^[\t\r\n =+\-@]/

function escapeCSVCell(value: string | null | undefined) {
  const raw = String(value ?? '')
  const neutralized = CSV_FORMULA_PREFIX.test(raw) ? `'${raw}` : raw
  return `"${neutralized.replace(/"/g, '""')}"`
}

function exportCSV(alerts: Alert[]) {
  const header = ['ID', 'Severity', 'Rule', 'Src IP', 'Dst IP', 'Host', 'Timestamp', 'Status']
    .map(escapeCSVCell)
    .join(',')
  const rows = alerts.map((alert) =>
    [
      alert.id,
      alert.severity,
      alert.rule,
      alert.srcIp ?? '',
      alert.dstIp ?? '',
      alert.host ?? '',
      alert.timestamp,
      alert.status,
    ].map(escapeCSVCell).join(',')
  )
  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `minisoc-alerts-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

const AlertsPage: React.FC = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const currentUser = useAuthStore((state) => state.user)
  const canMutateAlerts = currentUser?.role === 'admin' || currentUser?.role === 'analyst'
  const { data: runtimeStatus } = useRuntimeStatus()

  const { data: alerts = [], isLoading, isError } = useQuery({
    queryKey: queryKeys.alerts.all,
    queryFn: async () => {
      const response = await api.get<Alert[]>('/alerts/')
      return response.data
    },
    refetchInterval: 10_000,
  })

  const [search, setSearch] = useState('')
  const [filterSeverity, setFilterSeverity] = useState<Severity | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<AlertStatus | 'all'>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedId && alerts.length > 0) {
      setSelectedId(alerts[0].id)
      return
    }
    if (selectedId && !alerts.some((alert) => alert.id === selectedId)) {
      setSelectedId(alerts[0]?.id ?? null)
    }
  }, [alerts, selectedId])

  const filtered = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesSeverity = filterSeverity === 'all' || alert.severity === filterSeverity
      const matchesStatus = filterStatus === 'all' || alert.status === filterStatus
      const matchesSearch =
        !search ||
        alert.rule.toLowerCase().includes(search.toLowerCase()) ||
        (alert.srcIp ?? '').includes(search) ||
        alert.id.toLowerCase().includes(search.toLowerCase())
      return matchesSeverity && matchesStatus && matchesSearch
    })
  }, [alerts, filterSeverity, filterStatus, search])

  const selected = alerts.find((alert) => alert.id === selectedId) ?? null

  const severityCounts = useMemo(
    () =>
      alerts.reduce(
        (acc, alert) => {
          acc[alert.severity] += 1
          return acc
        },
        { critical: 0, high: 0, medium: 0, low: 0 } as Record<Severity, number>
      ),
    [alerts]
  )

  const updateStatusMutation = useMutation({
    mutationFn: async ({ alertId, status }: { alertId: string; status: AlertStatus }) => {
      const response = await api.patch<Alert>(`/alerts/${alertId}/status`, { status })
      return response.data
    },
    onSuccess: () => {
      void invalidateAlertsState(queryClient)
      void invalidateDashboardState(queryClient)
    },
  })

  const assignMutation = useMutation({
    mutationFn: async (alertId: string) => {
      if (!currentUser) {
        throw new Error('Missing current user')
      }
      const response = await api.patch<Alert>(`/alerts/${alertId}/assign`, {
        assignee_id: currentUser.id,
      })
      return response.data
    },
    onSuccess: () => {
      void invalidateAlertsState(queryClient)
    },
  })

  const convertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      const response = await api.post<{ incident_id: string }>(`/alerts/${alertId}/convert-to-incident`)
      return response.data
    },
    onSuccess: (data) => {
      void invalidateAlertsState(queryClient)
      void invalidateIncidentsState(queryClient)
      navigate(`/incidents?incidentId=${data.incident_id}`)
    },
  })

  const isMutating = updateStatusMutation.isPending || assignMutation.isPending || convertMutation.isPending
  const canAssignToMe = selected && currentUser ? selected.assigneeId !== currentUser.id : false

  return (
    <div className="density-compact flex min-h-full flex-col space-y-5 animate-in fade-in duration-500">
      <PageHeader
        title="Alert Queue"
        eyebrow="Triage workspace"
        description={`${alerts.length} events loaded. Filter by severity, status, rule, IP, or alert ID.`}
        actions={(
          <div className="flex flex-wrap gap-2">
          <StatusPill tone={runtimeStatus?.fallback_active ? 'warning' : 'success'}>
            {runtimeStatus?.fallback_active ? 'Fallback feed' : 'Live feed'}
          </StatusPill>
          {SEVERITIES.map((severity) => (
            <button
              key={severity}
              onClick={() => setFilterSeverity(filterSeverity === severity ? 'all' : severity)}
              className={`status-chip flex items-center gap-1.5 font-semibold capitalize transition-colors ${
                filterSeverity === severity ? 'ring-1 ring-white/20' : 'opacity-80 hover:opacity-100'
              }`}
              style={{
                background: SEVERITY_RGBA[severity].bg,
                borderColor: SEVERITY_RGBA[severity].border,
                color: SEVERITY_COLORS[severity],
              }}
            >
              <span className="font-black text-[10px]">{severityCounts[severity]}</span>
              <span>{severity}</span>
            </button>
          ))}
        </div>
        )}
      />

      {runtimeStatus?.fallback_active && (
        <div className="status-banner status-banner-warning">
          <span className="font-semibold">Fallback data active.</span>{' '}
          {runtimeStatus.fallback_reason ?? 'Primary SIEM ingestion is unavailable; alerts shown here are fallback-derived.'}{' '}
          <span className="text-text-secondary">Remediation: {runtimeStatus.primary_remediation_hint ?? 'Review Admin > Runtime integration health and test connection.'}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            placeholder="Search rule, IP, alert ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="field-control w-full pl-8 pr-8"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary">
              <X size={12} />
            </button>
          )}
        </div>

        <div className="relative">
          <select
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value as AlertStatus | 'all')}
            className="field-control cursor-pointer appearance-none pr-8"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="investigating">Investigating</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
          </select>
          <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
        </div>

        <span className="ml-auto text-xs text-text-tertiary">
          {filtered.length} / {alerts.length} shown
        </span>

        <button
          onClick={() => exportCSV(filtered)}
          className="action-button-secondary"
          title="Export filtered alerts as CSV"
        >
          <Download size={12} />
          Export
        </button>
      </div>

      <div className="flex min-h-[540px] flex-1 flex-col gap-4 overflow-hidden xl:flex-row">
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center text-sm text-text-tertiary">
            Fetching alerts...
          </div>
        ) : isError ? (
          <div className="flex flex-1 items-center justify-center text-sm text-brand-red">
            Unable to load alerts.
          </div>
        ) : (
          <AlertsTable alerts={filtered} selectedId={selectedId} onSelectAlert={setSelectedId} />
        )}

        {selected && (
          <AlertDetailPanel
            selected={selected}
            onClose={() => setSelectedId(null)}
            onAcknowledge={() => updateStatusMutation.mutate({ alertId: selected.id, status: 'acknowledged' })}
            onInvestigate={() => updateStatusMutation.mutate({ alertId: selected.id, status: 'investigating' })}
            onResolve={() => updateStatusMutation.mutate({ alertId: selected.id, status: 'resolved' })}
            onAssignToMe={() => assignMutation.mutate(selected.id)}
            onConvertToIncident={() => convertMutation.mutate(selected.id)}
            onOpenInAI={() => navigate(`/ai?contextType=alert&contextId=${selected.id}`)}
            isMutating={isMutating}
            canAssignToMe={canAssignToMe}
            canMutate={canMutateAlerts}
          />
        )}
      </div>
    </div>
  )
}

export default AlertsPage

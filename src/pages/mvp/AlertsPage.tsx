import React, { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Download, Search, X } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import { AlertsTable } from '../../features/alerts/components/AlertsTable'
import { AlertDetailPanel } from '../../features/alerts/components/AlertDetailPanel'
import { api } from '../../services/api'
import { useAuthStore } from '../../store/useAuthStore'
import type { Alert, AlertStatus, Severity } from '../../types/api'
import { SEVERITY_COLORS, SEVERITY_RGBA } from '../../theme/severity'

const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low']

function exportCSV(alerts: Alert[]) {
  const header = 'ID,Severity,Rule,Src IP,Dst IP,Host,Timestamp,Status'
  const rows = alerts.map((alert) =>
    [
      alert.id,
      alert.severity,
      `"${alert.rule.replace(/"/g, '""')}"`,
      alert.srcIp ?? '',
      alert.dstIp ?? '',
      alert.host ?? '',
      alert.timestamp,
      alert.status,
    ].join(',')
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

  const { data: alerts = [], isLoading, isError } = useQuery({
    queryKey: ['alerts'],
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
      queryClient.invalidateQueries({ queryKey: ['alerts'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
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
      queryClient.invalidateQueries({ queryKey: ['alerts'] })
    },
  })

  const convertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      const response = await api.post<{ incident_id: string }>(`/alerts/${alertId}/convert-to-incident`)
      return response.data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] })
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
      navigate(`/incidents?incidentId=${data.incident_id}`)
    },
  })

  const isMutating = updateStatusMutation.isPending || assignMutation.isPending || convertMutation.isPending
  const canAssignToMe = selected && currentUser ? selected.assigneeId !== currentUser.id : false

  return (
    <div className="flex flex-col h-full space-y-4 animate-in fade-in duration-500">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-4xl font-display font-extrabold tracking-tighter text-text-primary uppercase">
            Alert Queue
          </h2>
          <p className="text-[10px] font-mono text-text-tertiary mt-1">
            LIVE FEED // <span className="text-brand-blue">{alerts.length} EVENTS</span> - LAST SYNC{' '}
            {new Date().toISOString().replace('T', ' ').slice(0, 19)}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {SEVERITIES.map((severity) => (
            <button
              key={severity}
              onClick={() => setFilterSeverity(filterSeverity === severity ? 'all' : severity)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded border text-[9px] font-mono uppercase tracking-widest transition-all ${
                filterSeverity === severity ? 'ring-1 ring-white/20' : 'opacity-70 hover:opacity-100'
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
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            placeholder="Search rule, IP, alert ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full bg-bg-secondary border border-white/8 pl-8 pr-3 py-2 text-[11px] font-mono text-text-primary placeholder-text-tertiary rounded focus:border-brand-blue/60 focus:outline-none transition-colors"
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
            className="appearance-none bg-bg-secondary border border-white/8 pl-3 pr-8 py-2 text-[11px] font-mono text-text-secondary rounded focus:border-brand-blue/60 focus:outline-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="investigating">Investigating</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
          </select>
          <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
        </div>

        <span className="text-[9px] font-mono text-text-tertiary ml-auto">
          {filtered.length} / {alerts.length} shown
        </span>

        <button
          onClick={() => exportCSV(filtered)}
          className="flex items-center gap-1.5 px-3 py-2 bg-bg-secondary border border-white/8 rounded text-[9px] font-mono text-text-secondary hover:text-brand-blue hover:border-brand-blue/40 transition-all"
          title="Export filtered alerts as CSV"
        >
          <Download size={12} />
          EXPORT
        </button>
      </div>

      <div className="flex flex-1 gap-4 min-h-0 overflow-hidden">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center text-[10px] font-mono text-text-tertiary">
            FETCHING ALERTS...
          </div>
        ) : isError ? (
          <div className="flex-1 flex items-center justify-center text-[10px] font-mono text-brand-red">
            ERROR FETCHING ALERTS FROM DATABASE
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

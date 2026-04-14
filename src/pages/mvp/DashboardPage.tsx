import React from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Activity, Globe, ShieldAlert, TrendingUp } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'

import KPICard from '../../components/ui/KPICard'
import PageHeader from '../../components/ui/PageHeader'
import StatusPill from '../../components/ui/StatusPill'
import { queryKeys } from '../../lib/queryKeys'
import { useRuntimeStatus } from '../../hooks/useRuntimeStatus'
import { useUnreadAlerts } from '../../hooks/useUnreadAlerts'
import { api } from '../../services/api'
import type { DashboardSummary, TimelinePoint, TopSourcePoint } from '../../types/api'
import { SEVERITY_COLORS } from '../../theme/severity'

const DashboardPage: React.FC = () => {
  const { data: summary } = useQuery({
    queryKey: queryKeys.dashboard.summary,
    queryFn: async () => {
      const response = await api.get<DashboardSummary>('/dashboard/summary')
      return response.data
    },
  })

  const { data: timeline = [] } = useQuery({
    queryKey: queryKeys.dashboard.timeline,
    queryFn: async () => {
      const response = await api.get<TimelinePoint[]>('/dashboard/timeline')
      return response.data
    },
  })

  const { data: topSources = [] } = useQuery({
    queryKey: queryKeys.dashboard.topSources,
    queryFn: async () => {
      const response = await api.get<TopSourcePoint[]>('/dashboard/top-sources')
      return response.data
    },
  })

  const { unreadAlerts: activeAlerts = [] } = useUnreadAlerts()
  const { data: runtimeStatus } = useRuntimeStatus()
  const runtimeStateLabel = runtimeStatus?.runtime_health
    ? runtimeStatus.runtime_health.charAt(0).toUpperCase() + runtimeStatus.runtime_health.slice(1)
    : 'Unknown'

  const kpis = [
    {
      label: 'Total Alerts',
      value: String(summary?.total_alerts ?? 0),
      delta: `${summary?.new_alerts ?? 0} new`,
      trend: 'up' as const,
      color: SEVERITY_COLORS.info,
      icon: Activity,
    },
    {
      label: 'Critical Alerts',
      value: String(summary?.critical_alerts ?? 0),
      delta: 'Immediate review',
      trend: (summary?.critical_alerts ?? 0) > 0 ? 'up' as const : 'neutral' as const,
      color: SEVERITY_COLORS.critical,
      icon: ShieldAlert,
    },
    {
      label: 'Open Incidents',
      value: String(summary?.open_incidents ?? 0),
      delta: 'Tracked in board',
      trend: 'neutral' as const,
      color: SEVERITY_COLORS.high,
      icon: TrendingUp,
    },
    {
      label: 'Top Sources',
      value: String(topSources.length),
      delta: topSources[0] ? `${topSources[0].count} alerts from busiest source` : 'No active source',
      trend: 'neutral' as const,
      color: SEVERITY_COLORS.low,
      icon: Globe,
    },
  ]

  return (
    <div className="density-comfortable space-y-6 animate-in fade-in duration-700">
      <PageHeader
        title="Security Overview"
        eyebrow="Operations dashboard"
        description="Monitor current alert pressure, incident load, and the sources generating the most triage work."
        actions={(
          <>
            <StatusPill tone="info">{summary?.new_alerts ?? 0} new alerts</StatusPill>
            <StatusPill tone={(summary?.critical_alerts ?? 0) > 0 ? 'danger' : 'neutral'}>
              {summary?.critical_alerts ?? 0} critical
            </StatusPill>
            <StatusPill tone={runtimeStatus?.fallback_active ? 'warning' : 'success'}>
              {runtimeStatus?.fallback_active ? 'Fallback data' : 'Live telemetry'}
            </StatusPill>
          </>
        )}
      />

      <div className={`status-banner ${
        runtimeStatus?.fallback_active
          ? 'status-banner-warning'
          : 'status-banner-success'
      }`}>
        <span className="font-semibold">Data state: {runtimeStateLabel}.</span>{' '}
        {runtimeStatus?.fallback_active
          ? (runtimeStatus.fallback_reason ?? 'Dashboard is showing fallback-derived alert data.')
          : 'Dashboard is showing live ingestion data from the primary alert source.'}{' '}
        <span className="text-text-secondary">Check Admin &gt; Runtime for integration remediation actions.</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <KPICard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            delta={kpi.delta}
            trend={kpi.trend}
            accentColor={kpi.color}
            icon={kpi.icon}
          />
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 lg:col-span-8 glass-panel rounded-md p-6 industrial-border relative group">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-display font-semibold text-text-primary">Alert timeline</h3>
              <p className="mt-1 text-sm text-text-tertiary">Seven-day severity distribution.</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="day" stroke="#6F7D90" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6F7D90" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#141820', border: '1px solid rgba(255,255,255,0.12)', fontSize: '12px' }}
                  cursor={{ fill: 'rgba(74,141,255,0.1)' }}
                />
                <Bar dataKey="critical" stackId="a" fill={SEVERITY_COLORS.critical} radius={[0, 0, 0, 0]} barSize={24} name="Critical" />
                <Bar dataKey="high" stackId="a" fill={SEVERITY_COLORS.high} radius={[0, 0, 0, 0]} barSize={24} name="High" />
                <Bar dataKey="medium" stackId="a" fill={SEVERITY_COLORS.medium} radius={[0, 0, 0, 0]} barSize={24} name="Medium" />
                <Bar dataKey="low" stackId="a" fill={SEVERITY_COLORS.low} radius={[4, 4, 0, 0]} barSize={24} name="Low" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="col-span-12 lg:col-span-4 glass-panel rounded-md p-6 space-y-6">
          <div className="border-b border-white/10 pb-3">
            <h3 className="text-lg font-display font-semibold text-text-primary">Top sources</h3>
            <p className="mt-1 text-sm text-text-tertiary">Source IPs with the most active alerts.</p>
          </div>
          <div className="space-y-4">
            {topSources.map((source) => (
              <div key={source.src_ip} className="surface-card-muted">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-text-primary">{source.src_ip}</span>
                  <StatusPill tone="info">{source.count} alerts</StatusPill>
                </div>
              </div>
            ))}
            {topSources.length === 0 && (
              <div className="surface-card-muted py-4 text-center text-sm text-text-tertiary">No source data available.</div>
            )}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <section className="col-span-12 lg:col-span-6 glass-panel rounded-md p-6">
          <h3 className="mb-4 text-lg font-display font-semibold text-text-primary">Severity breakdown</h3>
          <div className="grid grid-cols-2 gap-4">
            {(['critical', 'high', 'medium', 'low'] as const).map((severity) => (
              <div key={severity} className="surface-card-muted">
                <div className="text-xs font-medium text-text-tertiary capitalize">{severity}</div>
                <div className="mt-2 text-2xl font-display font-semibold text-text-primary">
                  {summary?.top_severity_breakdown?.[severity] ?? 0}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="col-span-12 lg:col-span-6 glass-panel rounded-md p-6">
          <h3 className="mb-4 text-lg font-display font-semibold text-text-primary">Newest alerts</h3>
          <div className="space-y-3">
            {activeAlerts.slice(0, 4).map((alert) => (
              <div key={alert.id} className="surface-card-muted">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-text-tertiary">{alert.id}</span>
                  <StatusPill tone={alert.severity === 'critical' ? 'danger' : alert.severity === 'high' ? 'warning' : 'neutral'}>
                    {alert.severity}
                  </StatusPill>
                </div>
                <div className="mt-2 text-sm font-semibold text-text-primary">{alert.rule}</div>
                <div className="mt-1 text-xs font-mono text-text-tertiary">
                  {alert.srcIp ?? 'n/a'} {'->'} {alert.dstIp ?? 'n/a'}
                </div>
              </div>
            ))}
            {activeAlerts.length === 0 && (
              <div className="py-4 text-center text-sm text-text-tertiary">No active alerts.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default DashboardPage

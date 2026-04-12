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
import { Activity, ExternalLink, Globe, ShieldAlert, TrendingUp } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'

import KPICard from '../../components/ui/KPICard'
import { api } from '../../services/api'
import type { Alert, DashboardSummary, TimelinePoint, TopSourcePoint } from '../../types/api'
import { SEVERITY_COLORS } from '../../theme/severity'

const DashboardPage: React.FC = () => {
  const { data: summary } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => {
      const response = await api.get<DashboardSummary>('/dashboard/summary')
      return response.data
    },
  })

  const { data: timeline = [] } = useQuery({
    queryKey: ['dashboard', 'timeline'],
    queryFn: async () => {
      const response = await api.get<TimelinePoint[]>('/dashboard/timeline')
      return response.data
    },
  })

  const { data: topSources = [] } = useQuery({
    queryKey: ['dashboard', 'top-sources'],
    queryFn: async () => {
      const response = await api.get<TopSourcePoint[]>('/dashboard/top-sources')
      return response.data
    },
  })

  const { data: activeAlerts = [] } = useQuery({
    queryKey: ['alerts', 'dashboard-highlights'],
    queryFn: async () => {
      const response = await api.get<Alert[]>('/alerts/', {
        params: { status: 'new' },
      })
      return response.data
    },
    refetchInterval: 10_000,
  })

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
      delta: topSources[0]?.src_ip ?? 'No active source',
      trend: 'neutral' as const,
      color: SEVERITY_COLORS.low,
      icon: Globe,
    },
  ]

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex justify-between items-end border-b border-white/5 pb-4">
        <div>
          <h2 className="text-4xl font-display font-extrabold tracking-tighter text-text-primary uppercase leading-tight">
            Security Overview
          </h2>
          <p className="text-xs font-mono text-text-tertiary mt-2">
            REPORT-ALIGNED MVP // <span className="text-brand-blue font-bold">API-DRIVEN</span>
          </p>
        </div>
        <div className="flex space-x-2">
          <div className="px-3 py-1 bg-brand-blue/10 border-l-2 border-brand-blue text-[10px] font-mono text-brand-blue uppercase">
            {summary?.new_alerts ?? 0} New Alerts
          </div>
          <div className="px-3 py-1 bg-brand-red/10 border-l-2 border-brand-red text-[10px] font-mono text-brand-red uppercase">
            {summary?.critical_alerts ?? 0} Critical
          </div>
        </div>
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
        <section className="col-span-12 lg:col-span-8 glass-panel p-6 industrial-border relative group">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-display font-bold text-text-primary uppercase tracking-tight">Alert Timeline (7 Days)</h3>
            <button className="text-text-tertiary hover:text-brand-blue transition-colors">
              <ExternalLink size={16} />
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis dataKey="day" stroke="#555" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#555" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F1117', border: '1px solid #333', fontSize: '10px' }}
                  cursor={{ fill: 'rgba(61,142,240,0.1)' }}
                />
                <Bar dataKey="critical" stackId="a" fill={SEVERITY_COLORS.critical} radius={[0, 0, 0, 0]} barSize={24} name="Critical" />
                <Bar dataKey="high" stackId="a" fill={SEVERITY_COLORS.high} radius={[0, 0, 0, 0]} barSize={24} name="High" />
                <Bar dataKey="medium" stackId="a" fill={SEVERITY_COLORS.medium} radius={[0, 0, 0, 0]} barSize={24} name="Medium" />
                <Bar dataKey="low" stackId="a" fill={SEVERITY_COLORS.low} radius={[4, 4, 0, 0]} barSize={24} name="Low" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="col-span-12 lg:col-span-4 glass-panel p-6 border border-white/5 space-y-6">
          <h3 className="text-sm font-display font-bold text-text-primary uppercase tracking-widest border-b border-white/5 pb-2">Top Sources</h3>
          <div className="space-y-4">
            {topSources.map((source) => (
              <div key={source.src_ip} className="p-3 bg-bg-tertiary/20 border border-white/5 rounded">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-text-primary">{source.src_ip}</span>
                  <span className="text-[10px] font-mono text-brand-blue">{source.count} alerts</span>
                </div>
              </div>
            ))}
            {topSources.length === 0 && (
              <div className="text-[10px] font-mono text-text-tertiary text-center py-4">No source data available.</div>
            )}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-12 gap-6 pb-12">
        <section className="col-span-12 lg:col-span-6 glass-panel p-6 border border-white/5">
          <h3 className="text-sm font-display font-bold text-text-primary uppercase tracking-widest mb-4">Severity Breakdown</h3>
          <div className="grid grid-cols-2 gap-4">
            {(['critical', 'high', 'medium', 'low'] as const).map((severity) => (
              <div key={severity} className="p-4 bg-bg-tertiary/20 border border-white/5 rounded">
                <div className="text-[10px] font-mono text-text-tertiary uppercase">{severity}</div>
                <div className="text-2xl font-display font-bold text-text-primary mt-2">
                  {summary?.top_severity_breakdown?.[severity] ?? 0}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="col-span-12 lg:col-span-6 glass-panel p-6 border border-white/5">
          <h3 className="text-sm font-display font-bold text-text-primary uppercase tracking-widest mb-4">Newest Alerts</h3>
          <div className="space-y-3">
            {activeAlerts.slice(0, 4).map((alert) => (
              <div key={alert.id} className="p-3 bg-bg-tertiary/20 border border-white/5 rounded">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-text-tertiary">{alert.id}</span>
                  <span className="text-[9px] font-mono text-brand-blue uppercase">{alert.severity}</span>
                </div>
                <div className="text-xs font-bold text-text-primary mt-2">{alert.rule}</div>
                <div className="text-[10px] font-mono text-text-tertiary mt-1">
                  {alert.srcIp ?? 'n/a'} {'->'} {alert.dstIp ?? 'n/a'}
                </div>
              </div>
            ))}
            {activeAlerts.length === 0 && (
              <div className="text-[10px] font-mono text-text-tertiary text-center py-4">No active alerts.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default DashboardPage

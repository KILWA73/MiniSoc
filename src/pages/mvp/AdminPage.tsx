import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bot, Cpu, FileClock, Plug, ScrollText, ShieldCheck, Zap } from 'lucide-react'

import DesktopRuntimePanel from '../../components/admin/DesktopRuntimePanel'
import { api } from '../../services/api'
import { useSOCStore } from '../../store/useSOCStore'
import type { AdminModule, AuditLog } from '../../types/api'

const AdminPage: React.FC = () => {
  const agentConfig = useSOCStore((state) => state.agentConfig)
  const quickActions = useSOCStore((state) => state.quickActions)

  const { data: modules = [], isLoading: modulesLoading } = useQuery({
    queryKey: ['admin-modules'],
    queryFn: async () => {
      const response = await api.get<AdminModule[]>('/admin/modules')
      return response.data
    },
  })

  const { data: auditLogs = [], isLoading: auditLoading } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: async () => {
      const response = await api.get<AuditLog[]>('/admin/audit-logs')
      return response.data
    },
  })

  const healthyModules = modules.filter((module) => module.enabled && module.status === 'ok').length

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-4xl font-display font-extrabold tracking-tighter text-text-primary uppercase leading-tight">
            Control Plane
          </h2>
          <p className="text-xs font-mono text-text-tertiary mt-2">
            MODULE HEALTH + AUDIT VISIBILITY // <span className="text-brand-blue font-bold">{healthyModules}/{modules.length} HEALTHY</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="px-3 py-1 bg-brand-blue/10 border-l-2 border-brand-blue text-[10px] font-mono text-brand-blue uppercase">
            {auditLogs.length} Audit Events
          </div>
          <div className="px-3 py-1 bg-brand-green/10 border-l-2 border-brand-green text-[10px] font-mono text-brand-green uppercase">
            AI Model {agentConfig.model}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-5 space-y-6">
          <DesktopRuntimePanel />

          <section className="glass-panel border border-white/5 overflow-hidden">
            <div className="p-4 border-b border-white/5 bg-bg-tertiary/40 flex items-center justify-between">
              <h3 className="text-sm font-display font-bold text-text-primary uppercase tracking-widest flex items-center gap-2">
                <Plug size={16} className="text-brand-blue" />
                Integration Modules
              </h3>
              <span className="text-[10px] font-mono text-text-tertiary">report MVP</span>
            </div>

            <div className="p-4 space-y-3">
              {modulesLoading && <div className="text-[10px] font-mono text-text-tertiary">Loading modules...</div>}
              {!modulesLoading && modules.length === 0 && (
                <div className="text-[10px] font-mono text-text-tertiary">No modules reported by the backend.</div>
              )}
              {modules.map((module) => (
                <div key={module.id} className="rounded border border-white/5 bg-bg-tertiary/20 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-text-primary">{module.name}</div>
                      <div className="text-[10px] font-mono text-text-tertiary mt-1">{module.description}</div>
                    </div>
                    <span className={`px-2 py-1 rounded border text-[9px] font-mono uppercase ${
                      module.status === 'ok'
                        ? 'bg-brand-green/10 border-brand-green/30 text-brand-green'
                        : module.status === 'configured'
                          ? 'bg-brand-blue/10 border-brand-blue/30 text-brand-blue'
                          : 'bg-amber-400/10 border-amber-400/30 text-amber-200'
                    }`}>
                      {module.status}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 text-[10px] font-mono">
                    <span className="truncate text-brand-blue">{module.url}</span>
                    <span className={module.enabled ? 'text-brand-green' : 'text-text-tertiary'}>
                      {module.enabled ? 'enabled' : 'disabled'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-panel border border-white/5 overflow-hidden">
            <div className="p-4 border-b border-white/5 bg-bg-tertiary/40 flex items-center gap-2">
              <Bot size={16} className="text-brand-purple" />
              <h3 className="text-sm font-display font-bold text-text-primary uppercase tracking-widest">
                AI Session Settings
              </h3>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded border border-white/5 bg-bg-secondary/40 p-3">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-text-tertiary uppercase">
                    <Cpu size={12} />
                    Model
                  </div>
                  <div className="mt-2 text-sm font-bold text-text-primary uppercase">{agentConfig.model}</div>
                </div>
                <div className="rounded border border-white/5 bg-bg-secondary/40 p-3">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-text-tertiary uppercase">
                    <ShieldCheck size={12} />
                    Temperature
                  </div>
                  <div className="mt-2 text-sm font-bold text-text-primary">{agentConfig.temperature.toFixed(1)}</div>
                </div>
                <div className="rounded border border-white/5 bg-bg-secondary/40 p-3">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-text-tertiary uppercase">
                    <Zap size={12} />
                    Quick Actions
                  </div>
                  <div className="mt-2 text-sm font-bold text-text-primary">{quickActions.length}</div>
                </div>
              </div>

              <div className="rounded border border-brand-purple/20 bg-brand-purple/5 p-4">
                <div className="text-[10px] font-mono text-brand-purple uppercase">System Prompt</div>
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-text-primary">
                  {agentConfig.systemPrompt}
                </p>
                <p className="mt-3 text-[10px] font-mono text-text-tertiary">
                  These settings stay local to the current browser session in the MVP.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-mono text-text-tertiary uppercase">Fixed Quick Prompts</div>
                {quickActions.map((action) => (
                  <div key={action.id} className="rounded border border-white/5 bg-bg-secondary/30 p-3">
                    <div className="text-xs font-bold text-text-primary">{action.label}</div>
                    <div className="mt-1 text-[10px] font-mono text-text-tertiary">{action.prompt}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <section className="col-span-12 xl:col-span-7 glass-panel border border-white/5 overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-bg-tertiary/40 flex items-center justify-between">
            <h3 className="text-sm font-display font-bold text-text-primary uppercase tracking-widest flex items-center gap-2">
              <ScrollText size={16} className="text-brand-amber" />
              Audit Trail
            </h3>
            <span className="text-[10px] font-mono text-text-tertiary">latest administrative activity</span>
          </div>

          <div className="grid grid-cols-[170px_150px_130px_minmax(0,1fr)_170px] gap-4 px-5 py-3 border-b border-white/5 bg-bg-tertiary/20 text-[9px] font-mono text-text-tertiary uppercase tracking-widest">
            <span>Action</span>
            <span>Entity</span>
            <span>Actor</span>
            <span>Details</span>
            <span>Timestamp</span>
          </div>

          <div className="max-h-[760px] overflow-y-auto">
            {auditLoading && (
              <div className="p-6 text-center text-[10px] font-mono text-text-tertiary">Loading audit events...</div>
            )}
            {!auditLoading && auditLogs.length === 0 && (
              <div className="p-6 text-center text-[10px] font-mono text-text-tertiary">No audit events recorded yet.</div>
            )}
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="grid grid-cols-[170px_150px_130px_minmax(0,1fr)_170px] gap-4 px-5 py-4 border-b border-white/5 hover:bg-bg-tertiary/20 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-text-primary">{log.action}</div>
                  <div className="mt-1 text-[10px] font-mono text-text-tertiary">#{log.id}</div>
                </div>
                <div className="pt-0.5 text-[10px] font-mono text-text-secondary">
                  <div>{log.entity_type}</div>
                  <div className="mt-1 text-text-tertiary">{log.entity_id ?? 'n/a'}</div>
                </div>
                <div className="pt-0.5 text-[10px] font-mono text-text-secondary">
                  {log.user_id ?? 'system'}
                </div>
                <div className="pt-0.5 text-[10px] font-mono text-text-tertiary break-words">
                  {log.details ? JSON.stringify(log.details) : 'No extra details'}
                </div>
                <div className="pt-0.5 text-[10px] font-mono text-text-tertiary flex items-start gap-2">
                  <FileClock size={12} className="mt-0.5 text-brand-blue" />
                  <span>{log.created_at.slice(0, 19).replace('T', ' ')}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AdminPage

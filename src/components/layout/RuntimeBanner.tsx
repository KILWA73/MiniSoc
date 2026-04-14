import React from 'react'
import { AlertTriangle, Database, RadioTower } from 'lucide-react'

import { useRuntimeStatus } from '../../hooks/useRuntimeStatus'

const HEALTH_STYLE: Record<string, string> = {
  healthy: 'border-brand-green/30 bg-brand-green/10 text-brand-green',
  fallback: 'border-brand-amber/30 bg-brand-amber/10 text-brand-amber',
  degraded: 'border-brand-amber/30 bg-brand-amber/10 text-brand-amber',
  misconfigured: 'border-brand-red/30 bg-brand-red/10 text-brand-red',
  disabled: 'border-white/20 bg-bg-tertiary/50 text-text-secondary',
}

const RuntimeBanner: React.FC = () => {
  const { data } = useRuntimeStatus()

  if (!data || data.runtime_health === 'healthy') {
    return null
  }

  const opensearch = data.services.find((service) => service.id === 'opensearch')
  const runtimeLabel = data.runtime_health.charAt(0).toUpperCase() + data.runtime_health.slice(1)
  const hint = opensearch?.remediation_hint ?? data.primary_remediation_hint ?? 'Review integration settings in Admin > Runtime.'

  return (
    <div className="mx-4 mt-4 rounded-md border border-brand-amber/30 bg-brand-amber/10 px-4 py-3 sm:mx-6 lg:mx-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-brand-amber" />
          <div>
            <div className="text-sm font-semibold text-brand-amber">
              Runtime {runtimeLabel}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-text-primary">
              {data.fallback_reason ?? opensearch?.message ?? 'MiniSOC is not receiving live alerts from the primary source.'}
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Remediation: {hint}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 ${HEALTH_STYLE[data.runtime_health] ?? HEALTH_STYLE.degraded}`}>
            <AlertTriangle size={11} />
            {runtimeLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-bg-secondary/50 px-2 py-1 text-text-secondary">
            <Database size={11} className="text-brand-blue" />
            {data.database}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-bg-secondary/50 px-2 py-1 text-text-secondary">
            <RadioTower size={11} className="text-brand-blue" />
            alerts: {data.fallback_active ? 'fallback' : 'live'}
          </span>
        </div>
      </div>
    </div>
  )
}

export default RuntimeBanner

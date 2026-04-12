import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Database, RadioTower } from 'lucide-react'

import { api } from '../../services/api'
import type { RuntimeStatus } from '../../types/api'

const RuntimeBanner: React.FC = () => {
  const { data } = useQuery({
    queryKey: ['runtime-status'],
    queryFn: async () => {
      const response = await api.get<RuntimeStatus>('/runtime/status')
      return response.data
    },
    staleTime: 30_000,
    refetchInterval: 30_000,
  })

  if (!data?.degraded) {
    return null
  }

  const opensearch = data.services.find((service) => service.id === 'opensearch')

  return (
    <div className="mx-6 mt-4 rounded border border-amber-400/25 bg-amber-400/8 px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-300" />
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.24em] text-amber-300">
              Degraded Mode
            </div>
            <p className="mt-1 text-xs leading-relaxed text-amber-100">
              {opensearch?.message ?? 'MiniSOC is running with local fallback alerts because the optional SIEM source is unavailable.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-[10px] font-mono uppercase">
          <span className="inline-flex items-center gap-1 rounded border border-white/10 bg-bg-secondary/30 px-2 py-1 text-text-secondary">
            <Database size={11} className="text-brand-blue" />
            {data.database}
          </span>
          <span className="inline-flex items-center gap-1 rounded border border-white/10 bg-bg-secondary/30 px-2 py-1 text-text-secondary">
            <RadioTower size={11} className="text-brand-blue" />
            alerts: {data.alerts_source}
          </span>
        </div>
      </div>
    </div>
  )
}

export default RuntimeBanner

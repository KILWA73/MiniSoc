import type { FC } from 'react'
import { Link2 } from 'lucide-react'

import StatusBadge from '../shared/StatusBadge'
import type { AdminModule } from '../../types/api'

interface ModuleCardProps {
  module: AdminModule
}

export const ModuleCardSkeleton: FC = () => (
  <div
    role="status"
    aria-live="polite"
    className="animate-pulse rounded-md border border-white/10 bg-bg-tertiary/30 p-4"
  >
    <div className="flex items-start justify-between gap-3">
      <div className="w-full max-w-xs">
        <div className="h-3 w-1/2 rounded bg-white/10" />
        <div className="mt-3 h-2 w-full rounded bg-white/5" />
        <div className="mt-2 h-2 w-2/3 rounded bg-white/5" />
      </div>
      <div className="h-6 w-16 rounded bg-white/10" />
    </div>
  </div>
)

const ModuleCard: FC<ModuleCardProps> = ({ module }) => {
  return (
    <article className="rounded-md border border-white/10 bg-bg-tertiary/35 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-text-primary">{module.name}</h4>
          <p className="mt-1 text-xs leading-5 text-text-tertiary">{module.description}</p>
        </div>
        <StatusBadge status={module.status} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="inline-flex min-w-0 items-center gap-2 font-mono text-brand-blue">
          <Link2 size={12} className="shrink-0" aria-hidden="true" />
          <span className="truncate">{module.url}</span>
        </span>
        <StatusBadge status={module.enabled ? 'enabled' : 'disabled'} />
      </div>
    </article>
  )
}

export default ModuleCard

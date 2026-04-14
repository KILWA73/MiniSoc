import type { FC, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}

const EmptyState: FC<EmptyStateProps> = ({ icon: Icon, title, description, action }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-md border border-dashed border-white/10 px-5 py-8 text-center"
    >
      <Icon size={20} className="text-text-tertiary" aria-hidden="true" />
      <div className="mt-3 text-sm font-semibold text-text-primary">{title}</div>
      <p className="mt-1 max-w-md text-xs leading-5 text-text-tertiary">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export default EmptyState

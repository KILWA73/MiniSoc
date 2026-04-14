import type { FC, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface SectionHeaderProps {
  icon: LucideIcon
  title: string
  subtitle?: string
  badge?: ReactNode
  iconClassName?: string
}

const SectionHeader: FC<SectionHeaderProps> = ({
  icon: Icon,
  title,
  subtitle,
  badge,
  iconClassName = 'text-brand-blue',
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-bg-tertiary/50 p-4">
      <div className="min-w-0">
        <h3 className="flex items-center gap-2 text-lg font-display font-semibold text-text-primary">
          <Icon size={16} className={iconClassName} aria-hidden="true" />
          {title}
        </h3>
        {subtitle && <p className="mt-1 text-xs text-text-tertiary">{subtitle}</p>}
      </div>
      {badge && <div className="shrink-0">{badge}</div>}
    </div>
  )
}

export default SectionHeader

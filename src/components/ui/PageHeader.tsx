import type { FC, ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  eyebrow?: string
  description?: string
  actions?: ReactNode
  density?: 'compact' | 'comfortable'
}

const PageHeader: FC<PageHeaderProps> = ({ title, eyebrow, description, actions, density = 'comfortable' }) => {
  return (
    <header className={`page-header ${density === 'compact' ? 'density-compact' : 'density-comfortable'}`}>
      <div className="min-w-0">
        {eyebrow && <p className="page-eyebrow">{eyebrow}</p>}
        <h2 className="page-title">{title}</h2>
        {description && <p className="page-description">{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  )
}

export default PageHeader

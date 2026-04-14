import React from 'react'
import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { useUnreadAlerts } from '../../hooks/useUnreadAlerts'
import { useAuthStore } from '../../store/useAuthStore'
import { getNavigationItems } from '../../config/navigation'

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const user = useAuthStore((state) => state.user)
  const { unreadCount } = useUnreadAlerts()
  const navItems = getNavigationItems(user?.role)
  const containerClassName = isOpen
    ? 'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[86vw]'
    : 'hidden md:flex w-64'

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={onClose}
        />
      )}
      <aside className={`${containerClassName} flex-col h-full bg-bg-secondary border-r border-white/10 shrink-0 overflow-y-auto`}>
        <div className="flex items-start justify-between gap-4 p-6 pb-4">
          <div>
            <h1 className="text-2xl font-display font-semibold text-text-primary">
              MiniSOC
            </h1>
            <p className="mt-1 text-xs font-medium text-text-tertiary">
              Security operations
            </p>
          </div>
          {isOpen && (
            <button type="button" className="icon-button md:hidden" onClick={onClose} aria-label="Close navigation">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <nav className="flex-1 px-3 py-4" aria-label="Primary">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const badge = item.id === 'alerts' ? unreadCount : 0

              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  data-testid={`nav-${item.id}`}
                  onClick={onClose}
                  className={({ isActive }) => `side-nav-item w-full justify-between ${isActive ? 'active' : ''}`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon size={18} aria-hidden="true" className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {badge > 0 && (
                    <span
                      className="rounded bg-brand-red px-1.5 py-0.5 text-xs font-semibold text-white"
                      aria-label={`${badge} unread alerts`}
                    >
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                </NavLink>
              )
            })}
          </div>
        </nav>

        <div className="mt-auto p-4">
          <div className="rounded-md border border-brand-green/20 bg-brand-green/10 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-brand-green">Runtime ready</span>
              <span className="h-2 w-2 rounded-full bg-brand-green" aria-hidden="true" />
            </div>
            <p className="mt-2 text-xs leading-5 text-text-secondary">
              {user?.name ?? 'Operator'} signed in as {user?.role ?? 'viewer'}.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar

import React from 'react'
import { useLocation } from 'react-router-dom'
import { 
  Bell, 
  Cpu, 
  LogOut,
  Menu,
  Search,
} from 'lucide-react'
import { useUnreadAlerts } from '../../hooks/useUnreadAlerts'
import { logoutWithRevoke } from '../../services/authSession'
import { useAuthStore } from '../../store/useAuthStore'
import { useSOCStore } from '../../store/useSOCStore'
import { getNavigationItemByPath } from '../../config/navigation'

interface TopBarProps {
  onOpenMobileNav: () => void
}

const TopBar: React.FC<TopBarProps> = ({ onOpenMobileNav }) => {
  const agentConfig = useSOCStore(s => s.agentConfig)
  const user = useAuthStore((state) => state.user)
  const location = useLocation()
  const activeItem = getNavigationItemByPath(location.pathname, user?.role)
  const { unreadCount } = useUnreadAlerts()
  const initials = user?.name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? 'NA'

  return (
    <header className="flex min-h-16 items-center justify-between gap-4 border-b border-white/10 bg-bg-secondary/95 px-4 py-3 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" className="icon-button md:hidden" onClick={onOpenMobileNav} aria-label="Open navigation">
          <Menu size={18} aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <div className="text-xs font-medium text-text-tertiary">Workspace</div>
          <div className="truncate text-sm font-semibold text-text-primary">{activeItem?.label ?? 'Dashboard'}</div>
        </div>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('minisoc:open-command-palette'))}
          className="hidden items-center gap-2 rounded-md border border-white/10 bg-bg-primary/60 px-3 py-2 text-sm text-text-secondary transition-colors hover:border-brand-blue/40 hover:text-text-primary lg:flex"
        >
          <Search size={15} aria-hidden="true" />
          <span>Search commands</span>
          <kbd className="rounded border border-white/10 bg-bg-elevated px-1.5 py-0.5 text-xs text-text-tertiary">Ctrl K</kbd>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-md border border-white/10 bg-bg-primary/60 px-3 py-2 text-xs font-medium text-text-secondary sm:flex">
          <Cpu size={14} aria-hidden="true" className="text-brand-blue" />
          <span>{agentConfig.model}</span>
        </div>

        <button className="icon-button relative" aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}>
          <Bell size={18} aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-bg-secondary bg-brand-red px-1 text-xs font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
        <button
          className="icon-button hover:border-brand-red/40 hover:text-brand-red"
          aria-label="Logout"
          onClick={() => void logoutWithRevoke()}
        >
          <LogOut size={18} aria-hidden="true" />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-brand-blue/15 text-sm font-semibold text-brand-blue" aria-label={user?.name ?? 'Operator'}>
          {initials}
        </div>
      </div>
    </header>
  )
}

export default TopBar

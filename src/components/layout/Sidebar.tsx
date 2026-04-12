import React from 'react'
import { NavLink } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { 
  LayoutDashboard, 
  ShieldAlert, 
  Zap, 
  Users, 
  Settings,
  Layers3
} from 'lucide-react'
import { api } from '../../services/api'
import { useAuthStore } from '../../store/useAuthStore'

const Sidebar: React.FC = () => {
  const user = useAuthStore((state) => state.user)
  const { data: unreadAlerts = [] } = useQuery({
    queryKey: ['alerts', 'unread-sidebar'],
    queryFn: async () => {
      const response = await api.get('/alerts/', { params: { status: 'new' } })
      return response.data
    },
    refetchInterval: 10_000,
  })

  const unreadCount = unreadAlerts.length
  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'alerts', icon: ShieldAlert, label: 'Alerts', badge: unreadCount },
    { id: 'incidents', icon: Layers3, label: 'Incidents' },
    ...(user?.role === 'admin' || user?.role === 'analyst'
      ? [{ id: 'ai', icon: Zap, label: 'AI Analyst' }]
      : []),
    ...(user?.role === 'admin'
      ? [
          { id: 'users', icon: Users, label: 'Users' },
          { id: 'admin', icon: Settings, label: 'Admin' },
        ]
      : []),
  ]

  return (
    <aside className="hidden md:flex flex-col h-full bg-bg-secondary border-r border-white/5 w-64 shrink-0 overflow-y-auto">
      {/* Sidebar Header */}
      <div className="p-8 pb-4">
        <h1 className="text-3xl font-display font-bold tracking-tighter text-brand-blue text-glow">
          MINISOC
        </h1>
        <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-text-tertiary mt-1">
          Guardian Enterprise
        </p>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 mt-8">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.id}
              to={`/${item.id}`}
              data-testid={`nav-${item.id}`}
              className={({ isActive }) => `side-nav-item w-full flex items-center justify-between border-0 bg-transparent text-left cursor-pointer ${isActive ? 'active' : ''}`}
            >
              <div className="flex items-center space-x-3">
                <item.icon size={18} aria-hidden="true" />
                <span className="text-sm">{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                 <span
                   className="px-1.5 py-0.5 text-[9px] bg-brand-red text-white font-bold rounded"
                   aria-label={`${item.badge} unread alerts`}
                 >
                   {item.badge > 99 ? '99+' : item.badge}
                 </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Sidebar Footer Indicator */}
      <div className="p-6 mt-auto">
        <div className="bg-bg-tertiary p-4 border-l-2 border-brand-blue rounded-r-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-brand-blue uppercase">SEC_LEVEL</span>
            <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse-fast shadow-[0_0_8px_#32C77A]"></span>
          </div>
          <p className="text-xs font-mono text-text-primary">System Secure</p>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar

import React from 'react'
import { useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { 
  Search, 
  Bell, 
  Settings, 
  Cpu, 
  ChevronRight,
  LogOut
} from 'lucide-react'
import { api } from '../../services/api'
import { logoutWithRevoke } from '../../services/authSession'
import { useAuthStore } from '../../store/useAuthStore'
import { useSOCStore } from '../../store/useSOCStore'

const TopBar: React.FC = () => {
  const agentConfig = useSOCStore(s => s.agentConfig)
  const user = useAuthStore((state) => state.user)
  const location = useLocation()
  const activeTab = location.pathname === '/' ? 'dashboard' : location.pathname.substring(1)
  const { data: unreadAlerts = [] } = useQuery({
    queryKey: ['alerts', 'unread-topbar'],
    queryFn: async () => {
      const response = await api.get('/alerts/', { params: { status: 'new' } })
      return response.data
    },
    refetchInterval: 10_000,
  })
  const unreadCount = unreadAlerts.length
  const initials = user?.name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? 'NA'

  return (
    <header className="flex justify-between items-center w-full px-8 py-3 bg-bg-secondary/60 backdrop-blur-xl border-b border-white/5 z-20">
      <div className="flex items-center space-x-6">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center space-x-2 text-[10px] font-mono text-text-tertiary">
          <span>ROOT</span>
          <ChevronRight size={12} className="text-text-tertiary" />
          <span className="text-brand-blue font-bold uppercase">{activeTab}</span>
        </div>

        {/* Global Search Interface */}
        <div className="hidden lg:flex items-center bg-bg-primary/40 border border-white/5 px-3 py-1.5 w-72 group focus-within:border-brand-blue/50 transition-colors">
          <Search size={14} className="text-text-tertiary group-focus-within:text-brand-blue" />
          <input 
            type="text" 
            placeholder="Search security data..." 
            aria-label="Search security data"
            className="bg-transparent border-none focus:ring-0 text-[10px] font-mono w-full text-text-primary placeholder:text-text-tertiary ml-2 outline-none uppercase"
          />
        </div>
      </div>

      <div className="flex items-center space-x-6">
        {/* System Monitoring Highlights */}
        <div className="hidden xl:flex items-center space-x-6 mr-6 border-r border-white/5 pr-6">
          <div className="flex items-center space-x-1.5 px-2 py-1 bg-brand-purple/10 border border-brand-purple/30 rounded text-[9px] font-mono text-brand-purple uppercase">
            <Cpu size={10} /> {agentConfig.model.toUpperCase()}
          </div>
          <div className="text-[10px] font-mono">
            <span className="text-text-tertiary">UPTIME: </span>
            <span className="text-brand-green font-bold">99.98%</span>
          </div>
        </div>

        {/* Action Icons */}
        <div className="flex items-center space-x-4">
          <button className="relative text-text-secondary hover:text-brand-blue transition-colors" aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}>
            <Bell size={18} aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-brand-red text-white text-[9px] font-bold rounded-full flex items-center justify-center border border-bg-secondary">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
          <button className="text-text-secondary hover:text-brand-blue transition-colors" aria-label="Settings">
            <Settings size={18} aria-hidden="true" />
          </button>
          <button className="text-text-secondary hover:text-brand-blue transition-colors" aria-label="Agent Status">
            <Cpu size={18} aria-hidden="true" />
          </button>
          <button
            className="text-text-secondary hover:text-brand-red transition-colors"
            aria-label="Logout"
            onClick={() => void logoutWithRevoke()}
          >
            <LogOut size={18} aria-hidden="true" />
          </button>

          {/* User Profile Thumbnail */}
          <div className="w-8 h-8 rounded-full bg-bg-tertiary border border-white/10 flex items-center justify-center overflow-hidden ml-2 group cursor-pointer hover:border-brand-blue/30">
            <div className="w-full h-full bg-gradient-to-br from-brand-purple to-brand-blue opacity-80 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] font-bold text-white">
              {initials}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default TopBar

import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import CommandPalette from './CommandPalette'
import RuntimeBanner from './RuntimeBanner'
import { useAuthStore } from '../../store/useAuthStore'

const MainLayout: React.FC = () => {
  const user = useAuthStore((state) => state.user)

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-bg-primary relative overflow-hidden">
        {/* Top Header Bar */}
        <TopBar />
        <RuntimeBanner />

        {/* Dynamic Page Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
          <Outlet />
        </div>

        <footer className="absolute bottom-0 left-0 w-full bg-bg-secondary/80 backdrop-blur-md border-t border-white/5 px-6 py-2 flex items-center justify-between pointer-events-none z-20">
          <div className="flex items-center space-x-6 text-[9px] font-mono text-text-tertiary">
            <div className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-blue animate-pulse-fast"></span>
              <span>SYSTEM_STREAM: ACTIVE</span>
            </div>
            <div className="hidden md:block">ENCRYPTION: AES-256-GCM</div>
            <div className="hidden sm:block uppercase">Operator: {user?.name ?? 'Unknown'}</div>
          </div>
          <div className="text-[9px] font-mono text-text-tertiary italic uppercase">
            MiniSOC // Classified // 2026-04-09
          </div>
        </footer>
      </main>
      <CommandPalette />
    </div>
  )
}

export default MainLayout

import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import CommandPalette from './CommandPalette'
import RuntimeBanner from './RuntimeBanner'

const MainLayout: React.FC = () => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">
      <Sidebar />
      {mobileNavOpen && <Sidebar isOpen onClose={() => setMobileNavOpen(false)} />}

      <main className="flex-1 flex flex-col min-w-0 bg-bg-primary relative overflow-hidden">
        <TopBar onOpenMobileNav={() => setMobileNavOpen(true)} />
        <RuntimeBanner />

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
      <CommandPalette />
    </div>
  )
}

export default MainLayout

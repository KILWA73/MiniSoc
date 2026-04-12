import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ShieldAlert, Activity, Users, Settings, FileText } from 'lucide-react'

const CommandPalette: React.FC = () => {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus()
    }
  }, [open])

  if (!open) return null

  const navigationOptions = [
    { label: 'Dashboard', path: '/dashboard', icon: <Activity className="w-4 h-4" /> },
    { label: 'Alerts', path: '/alerts', icon: <ShieldAlert className="w-4 h-4" /> },
    { label: 'Threat Matrix', path: '/threats', icon: <ShieldAlert className="w-4 h-4" /> },
    { label: 'AI Analyst', path: '/ai', icon: <Activity className="w-4 h-4" /> },
    { label: 'Network', path: '/network', icon: <Activity className="w-4 h-4" /> },
    { label: 'Reports', path: '/reports', icon: <FileText className="w-4 h-4" /> },
    { label: 'Users', path: '/users', icon: <Users className="w-4 h-4" /> },
    { label: 'Settings', path: '/admin', icon: <Settings className="w-4 h-4" /> },
  ]

  const filteredOptions = navigationOptions.filter(opt => 
    opt.label.toLowerCase().includes(search.toLowerCase())
  )

  const handleSelect = (path: string) => {
    navigate(path)
    setOpen(false)
    setSearch('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-black/50 backdrop-blur-sm">
      <div 
        className="w-full max-w-lg bg-[#151A23] border border-[#2A3441] rounded-lg shadow-2xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3 border-b border-[#2A3441]">
          <Search className="w-5 h-5 text-[#94A3B8] mr-3" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent text-[#E2E8F0] placeholder-[#94A3B8] outline-none text-lg"
            placeholder="Search commands or navigate..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 font-mono text-[10px] font-medium text-[#94A3B8] bg-[#2A3441] rounded border border-[#2A3441]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[300px] overflow-y-auto p-2">
          {filteredOptions.length === 0 ? (
            <div className="p-4 text-center text-[#94A3B8]">
              No results found.
            </div>
          ) : (
            <div className="space-y-1">
              <div className="px-2 py-1.5 text-xs font-semibold text-[#94A3B8] uppercase">Navigate</div>
              {filteredOptions.map((opt) => (
                <button
                  key={opt.path}
                  className="w-full flex items-center px-2 py-2.5 text-sm text-[#E2E8F0] hover:bg-[#2A3441] hover:text-white rounded-md transition-colors"
                  onClick={() => handleSelect(opt.path)}
                >
                  <span className="mr-3 text-[#94A3B8]">{opt.icon}</span>
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Background overlay click handler */}
      <div className="absolute inset-0 -z-10" onClick={() => setOpen(false)} />
    </div>
  )
}

export default CommandPalette

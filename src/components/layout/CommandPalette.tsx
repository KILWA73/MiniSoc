import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { getNavigationItems } from '../../config/navigation'
import { useAuthStore } from '../../store/useAuthStore'

const CommandPalette: React.FC = () => {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)

  useEffect(() => {
    const openPalette = () => setOpen(true)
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
    window.addEventListener('minisoc:open-command-palette', openPalette)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('minisoc:open-command-palette', openPalette)
    }
  }, [])

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus()
    }
  }, [open])

  if (!open) return null

  const navigationOptions = getNavigationItems(user?.role)
  const filteredOptions = navigationOptions.filter((opt) => 
    `${opt.label} ${opt.description}`.toLowerCase().includes(search.toLowerCase())
  )

  const handleSelect = (path: string) => {
    navigate(path)
    setOpen(false)
    setSearch('')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[16vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div 
        className="w-full max-w-xl overflow-hidden rounded-md border border-white/10 bg-bg-secondary shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-white/10 px-4 py-3">
          <Search className="mr-3 h-5 w-5 text-text-tertiary" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent text-base text-text-primary placeholder:text-text-tertiary outline-none"
            placeholder="Search commands or navigate..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <kbd className="hidden rounded border border-white/10 bg-bg-elevated px-1.5 py-0.5 font-mono text-xs font-medium text-text-tertiary sm:inline-flex">
            ESC
          </kbd>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2">
          {filteredOptions.length === 0 ? (
            <div className="p-6 text-center text-sm text-text-tertiary">
              No results found.
            </div>
          ) : (
            <div className="space-y-1">
              <div className="px-2 py-1.5 text-xs font-semibold text-text-tertiary">Navigate</div>
              {filteredOptions.map((opt) => (
                (() => {
                  const Icon = opt.icon

                  return (
                <button
                  key={opt.path}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-sm text-text-primary transition-colors hover:bg-bg-elevated"
                  onClick={() => handleSelect(opt.path)}
                >
                  <Icon size={17} aria-hidden="true" className="shrink-0 text-text-tertiary" />
                  <span className="min-w-0">
                    <span className="block font-medium">{opt.label}</span>
                    <span className="block truncate text-xs text-text-tertiary">{opt.description}</span>
                  </span>
                </button>
                  )
                })()
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="absolute inset-0 -z-10" onClick={() => setOpen(false)} />
    </div>
  )
}

export default CommandPalette

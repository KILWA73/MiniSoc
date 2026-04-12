import React, { useState } from 'react'
import { Copy, Check } from 'lucide-react'

interface MonoTextProps {
  value: string
  size?: 'sm' | 'base' | 'lg'
  copyable?: boolean
  color?: string
  className?: string
}

const MonoText: React.FC<MonoTextProps> = ({
  value,
  size = 'base',
  copyable = true,
  color = 'text-brand-teal',
  className = '',
}) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard unavailable: non-HTTPS context or Permissions API denied
      console.warn('[MonoText] Clipboard write failed for value:', value)
    }
  }

  const sizeClass = {
    sm: 'text-[9px]',
    base: 'text-[10px]',
    lg: 'text-xs',
  }[size]

  return (
    <span
      className={`group inline-flex items-center gap-1 font-mono ${sizeClass} ${color} ${className}`}
    >
      <span className="select-all">{value}</span>
      {copyable && (
        <button
          onClick={handleCopy}
          className="opacity-0 group-hover:opacity-100 transition-opacity ml-0.5 text-text-tertiary hover:text-brand-blue"
          title="Copy to clipboard"
          aria-label="Copy to clipboard"
        >
          {copied ? (
            <Check size={10} className="text-brand-green" aria-hidden="true" />
          ) : (
            <Copy size={10} aria-hidden="true" />
          )}
        </button>
      )}
    </span>
  )
}

export default MonoText

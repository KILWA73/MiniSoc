import React from 'react'
import { X, ShieldAlert, Shield, Info } from 'lucide-react'
import { useSOCStore } from '../../store/useSOCStore'
import type { ToastItem } from '../../store/useSOCStore'

const TOAST_STYLE: Record<string, { border: string; icon: React.ElementType }> = {
  critical: { border: 'border-l-brand-red', icon: ShieldAlert },
  high:     { border: 'border-l-brand-amber', icon: Shield },
  medium:   { border: 'border-l-brand-purple', icon: Shield },
  low:      { border: 'border-l-brand-green', icon: Info },
  info:     { border: 'border-l-brand-blue', icon: Info },
}

const SEVERITY_LABEL_COLOR: Record<string, string> = {
  critical: 'text-brand-red',
  high: 'text-brand-amber',
  medium: 'text-brand-purple',
  low: 'text-brand-green',
  info: 'text-brand-blue',
}

const SingleToast: React.FC<{ toast: ToastItem }> = ({ toast }) => {
  const dismiss = useSOCStore((s) => s.dismissToast)
  const cfg = TOAST_STYLE[toast.severity] ?? TOAST_STYLE.info
  const Icon = cfg.icon

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`flex w-80 items-start gap-3 rounded-md border border-white/10 border-l-4 bg-bg-secondary/95 px-4 py-3 shadow-xl ${cfg.border} animate-in slide-in-from-right-4 duration-300`}
    >
      <Icon size={16} aria-hidden="true" className={`mt-0.5 shrink-0 ${SEVERITY_LABEL_COLOR[toast.severity]}`} />
      <div className="min-w-0 flex-1">
        <div className={`text-xs font-semibold capitalize ${SEVERITY_LABEL_COLOR[toast.severity]}`}>
          {toast.severity} alert
        </div>
        <div className="mt-0.5 truncate text-sm font-medium leading-snug text-text-primary">
          {toast.title}
        </div>
        <div className="mt-1 text-xs font-mono text-text-tertiary">
          src: {toast.srcIp}
        </div>
      </div>
      <button
        onClick={() => dismiss(toast.id)}
        aria-label="Dismiss alert"
        className="mt-0.5 shrink-0 text-text-tertiary transition-colors hover:text-text-primary"
      >
        <X size={12} aria-hidden="true" />
      </button>
    </div>
  )
}

const ToastContainer: React.FC = () => {
  const toasts = useSOCStore((s) => s.toasts)

  if (toasts.length === 0) return null

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <SingleToast toast={t} />
        </div>
      ))}
    </div>
  )
}

export default ToastContainer

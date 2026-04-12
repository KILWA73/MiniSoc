// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  MiniGuard — Toast Notification System
//  Bottom-right toasts with severity color coding
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
import React from 'react'
import { X, ShieldAlert, Shield, Info } from 'lucide-react'
import { useSOCStore } from '../../store/useSOCStore'
import type { ToastItem } from '../../store/useSOCStore'

const TOAST_STYLE: Record<string, { border: string; glow: string; icon: React.ElementType }> = {
  critical: { border: 'border-l-brand-red', glow: 'shadow-[0_0_16px_rgba(240,72,72,0.3)]', icon: ShieldAlert },
  high:     { border: 'border-l-brand-amber', glow: 'shadow-[0_0_16px_rgba(240,168,50,0.25)]', icon: Shield },
  medium:   { border: 'border-l-brand-purple', glow: '', icon: Shield },
  low:      { border: 'border-l-brand-green', glow: '', icon: Info },
  info:     { border: 'border-l-brand-teal', glow: '', icon: Info },
}

const SEVERITY_LABEL_COLOR: Record<string, string> = {
  critical: 'text-brand-red',
  high: 'text-brand-amber',
  medium: 'text-brand-purple',
  low: 'text-brand-green',
  info: 'text-brand-teal',
}

const SingleToast: React.FC<{ toast: ToastItem }> = ({ toast }) => {
  const dismiss = useSOCStore((s) => s.dismissToast)
  const cfg = TOAST_STYLE[toast.severity] ?? TOAST_STYLE.info
  const Icon = cfg.icon

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`flex items-start gap-3 bg-bg-secondary/95 backdrop-blur-lg border border-white/8 border-l-4 ${cfg.border} ${cfg.glow} rounded-r px-4 py-3 w-80 animate-in slide-in-from-right-4 duration-300`}
    >
      <Icon size={16} aria-hidden="true" className={`shrink-0 mt-0.5 ${SEVERITY_LABEL_COLOR[toast.severity]}`} />
      <div className="flex-1 min-w-0">
        <div className={`text-[9px] font-mono font-bold uppercase tracking-widest ${SEVERITY_LABEL_COLOR[toast.severity]}`}>
          {toast.severity} — LIVE ALERT
        </div>
        <div className="text-[11px] font-medium text-text-primary mt-0.5 leading-snug truncate">
          {toast.title}
        </div>
        <div className="text-[9px] font-mono text-text-tertiary mt-1">
          src: {toast.srcIp}
        </div>
      </div>
      <button
        onClick={() => dismiss(toast.id)}
        aria-label="Dismiss alert"
        className="text-text-tertiary hover:text-text-primary transition-colors shrink-0 mt-0.5"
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
    <div className="fixed bottom-10 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <SingleToast toast={t} />
        </div>
      ))}
    </div>
  )
}

export default ToastContainer

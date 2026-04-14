import type { Severity as ApiSeverity } from '../types/api'

export type Severity = ApiSeverity | 'info'

// Hex colours for charts and raw inline styles
export const SEVERITY_COLORS: Record<Severity, string> = {
  critical: '#F05252',
  high:     '#EAB84D',
  medium:   '#8BA4C7',
  low:      '#3BCF8E',
  info:     '#4A8DFF'
}

// RGBA colours for inline transparent backgrounds/borders
export const SEVERITY_RGBA: Record<Severity, { bg: string; border: string }> = {
  critical: { bg: 'rgba(240,82,82,0.12)', border: 'rgba(240,82,82,0.4)' },
  high:     { bg: 'rgba(234,184,77,0.12)', border: 'rgba(234,184,77,0.4)' },
  medium:   { bg: 'rgba(139,164,199,0.12)', border: 'rgba(139,164,199,0.4)' },
  low:      { bg: 'rgba(59,207,142,0.12)', border: 'rgba(59,207,142,0.4)' },
  info:     { bg: 'rgba(74,141,255,0.12)', border: 'rgba(74,141,255,0.4)' }
}

// Tailwind utility classes for components
export const SEVERITY_CLASSES: Record<Severity, { bg: string; text: string; border: string; indicator: string }> = {
  critical: { bg: 'bg-brand-red/10',    text: 'text-brand-red',    border: 'border-brand-red/30',    indicator: 'bg-brand-red' },
  high:     { bg: 'bg-brand-amber/10',  text: 'text-brand-amber',  border: 'border-brand-amber/30',  indicator: 'bg-brand-amber' },
  medium:   { bg: 'bg-brand-purple/10', text: 'text-brand-purple', border: 'border-brand-purple/30', indicator: 'bg-brand-purple' },
  low:      { bg: 'bg-brand-green/10',  text: 'text-brand-green',  border: 'border-brand-green/30',  indicator: 'bg-brand-green' },
  info:     { bg: 'bg-brand-blue/10',   text: 'text-brand-blue',   border: 'border-brand-blue/30',   indicator: 'bg-brand-blue' },
}

import type { Severity as ApiSeverity } from '../types/api'

export type Severity = ApiSeverity | 'info'

// Hex colours for charts and raw inline styles
export const SEVERITY_COLORS: Record<Severity, string> = {
  critical: '#F04848',
  high:     '#F0A832',
  medium:   '#8B5CF6',
  low:      '#32C77A',
  info:     '#3D8EF0'
}

// RGBA colours for inline transparent backgrounds/borders
export const SEVERITY_RGBA: Record<Severity, { bg: string; border: string }> = {
  critical: { bg: 'rgba(240,72,72,0.12)',  border: 'rgba(240,72,72,0.4)' },
  high:     { bg: 'rgba(240,168,50,0.12)', border: 'rgba(240,168,50,0.4)' },
  medium:   { bg: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.4)' },
  low:      { bg: 'rgba(50,199,122,0.12)', border: 'rgba(50,199,122,0.4)' },
  info:     { bg: 'rgba(61,142,240,0.12)', border: 'rgba(61,142,240,0.4)' }
}

// Tailwind utility classes for components
export const SEVERITY_CLASSES: Record<Severity, { bg: string; text: string; border: string; indicator: string }> = {
  critical: { bg: 'bg-brand-red/10',    text: 'text-brand-red',    border: 'border-brand-red/30',    indicator: 'bg-brand-red' },
  high:     { bg: 'bg-brand-amber/10',  text: 'text-brand-amber',  border: 'border-brand-amber/30',  indicator: 'bg-brand-amber' },
  medium:   { bg: 'bg-brand-purple/10', text: 'text-brand-purple', border: 'border-brand-purple/30', indicator: 'bg-brand-purple' },
  low:      { bg: 'bg-brand-green/10',  text: 'text-brand-green',  border: 'border-brand-green/30',  indicator: 'bg-brand-green' },
  info:     { bg: 'bg-brand-blue/10',   text: 'text-brand-blue',   border: 'border-brand-blue/30',   indicator: 'bg-brand-blue' },
}

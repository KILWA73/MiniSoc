import React from 'react'
import { X, CheckCircle2, ArrowUpRight, Bot, UserPlus, ShieldCheck } from 'lucide-react'
import ThreatBadge from '../../../components/ui/ThreatBadge'
import MonoText from '../../../components/ui/MonoText'
import type { Alert } from '../../../types/api'

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  new:           { label: 'NEW',          color: 'text-brand-red bg-brand-red/10 border-brand-red/30' },
  investigating: { label: 'INVESTIGATING', color: 'text-brand-amber bg-brand-amber/10 border-brand-amber/30' },
  acknowledged:  { label: 'ACK',          color: 'text-brand-blue bg-brand-blue/10 border-brand-blue/30' },
  resolved:      { label: 'RESOLVED',     color: 'text-brand-green bg-brand-green/10 border-brand-green/30' },
}

interface AlertDetailPanelProps {
  selected: Alert
  onClose: () => void
  onAcknowledge: () => void
  onInvestigate: () => void
  onResolve: () => void
  onAssignToMe: () => void
  onConvertToIncident: () => void
  onOpenInAI: () => void
  isMutating?: boolean
  canAssignToMe?: boolean
  canMutate?: boolean
}

export const AlertDetailPanel: React.FC<AlertDetailPanelProps> = ({
  selected,
  onClose,
  onAcknowledge,
  onInvestigate,
  onResolve,
  onAssignToMe,
  onConvertToIncident,
  onOpenInAI,
  isMutating = false,
  canAssignToMe = true,
  canMutate = true,
}) => {
  return (
    <div className="flex max-h-[70vh] w-full shrink-0 flex-col overflow-y-auto rounded-md border border-white/10 bg-bg-secondary/90 text-sm xl:max-h-none xl:w-80">
      <div className="flex items-start justify-between gap-2 border-b border-white/10 bg-bg-tertiary/50 p-4">
        <div>
          <div className="mb-1 text-xs font-mono text-text-tertiary">{selected.id}</div>
          <ThreatBadge severity={selected.severity} />
        </div>
        <button onClick={onClose} className="text-text-tertiary hover:text-text-primary mt-0.5" aria-label="Close panel">
          <X size={14} />
        </button>
      </div>

      <div className="p-4 space-y-5 flex-1">
        <div>
          <div className="mb-1 text-xs font-medium text-text-tertiary">Rule</div>
          <p className="text-sm font-semibold leading-snug text-text-primary">{selected.rule}</p>
        </div>

        {selected.logType && (
          <div>
            <div className="mb-1 text-xs font-medium text-text-tertiary">Source</div>
            <span className="rounded border border-brand-teal/30 bg-brand-teal/10 px-1.5 py-0.5 text-xs font-medium text-brand-teal">
              {selected.logType}
            </span>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-xs font-medium text-text-tertiary">Network</div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-xs font-mono text-text-tertiary">SRC</span>
            <MonoText value={selected.srcIp ?? 'n/a'} color="text-brand-red" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-xs font-mono text-text-tertiary">DST</span>
            <MonoText value={selected.dstIp ?? 'n/a'} color="text-brand-teal" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-xs font-mono text-text-tertiary">HOST</span>
            <MonoText value={selected.host ?? 'n/a'} color="text-text-secondary" />
          </div>
        </div>

        <div>
          <div className="mb-1 text-xs font-medium text-text-tertiary">Status</div>
          <span className={`rounded border px-2 py-1 text-xs font-medium ${STATUS_CONFIG[selected.status].color}`}>
            {STATUS_CONFIG[selected.status].label}
          </span>
        </div>

        <div>
          <div className="mb-1 text-xs font-medium text-text-tertiary">Timestamp</div>
          <MonoText value={selected.timestamp} color="text-text-secondary" />
        </div>

        {selected.mitre && selected.mitre.length > 0 && (
          <div>
            <div className="mb-2 text-xs font-medium text-text-tertiary">MITRE ATT&CK</div>
            <div className="flex flex-wrap gap-1">
              {selected.mitre.map((tag) => (
                <a
                  key={tag.id}
                  href={`https://attack.mitre.org/techniques/${tag.id.replace('.', '/')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`${tag.name} - ${tag.tactic}`}
                  className="rounded border border-brand-purple/30 bg-brand-purple/10 px-1.5 py-0.5 text-xs font-mono text-brand-purple transition-colors hover:bg-brand-purple/20"
                >
                  {tag.id}
                </a>
              ))}
            </div>
            <div className="mt-2 space-y-1">
              {selected.mitre.map((tag) => (
                <div key={tag.id} className="text-xs font-mono text-text-tertiary">
                  <span className="text-brand-purple">{tag.id}</span> - {tag.name}{' '}
                  <span className="text-text-tertiary/60">({tag.tactic})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2 border-t border-white/10 p-4">
        <button
          onClick={onConvertToIncident}
          disabled={Boolean(selected.incidentId) || isMutating || !canMutate}
          className="action-button-primary w-full"
        >
          <ArrowUpRight size={12} />
          {selected.incidentId ? `Incident ${selected.incidentId}` : 'Promote to Incident'}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onAcknowledge}
            disabled={isMutating || selected.status === 'acknowledged' || !canMutate}
            className="action-button-secondary px-2 py-2 text-xs"
          >
            <CheckCircle2 size={11} />
            Acknowledge
          </button>
          <button
            onClick={onInvestigate}
            disabled={isMutating || selected.status === 'investigating' || !canMutate}
            className="action-button-secondary px-2 py-2 text-xs"
          >
            <ShieldCheck size={11} />
            Investigate
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onResolve}
            disabled={isMutating || selected.status === 'resolved' || !canMutate}
            className="action-button-secondary px-2 py-2 text-xs"
          >
            <CheckCircle2 size={11} />
            Resolve
          </button>
          <button
            onClick={onAssignToMe}
            disabled={isMutating || !canAssignToMe || !canMutate}
            className="action-button-secondary px-2 py-2 text-xs"
          >
            <UserPlus size={11} />
            Assign To Me
          </button>
        </div>
        <button
          onClick={onOpenInAI}
          className="action-button-secondary w-full border-brand-purple/30 bg-brand-purple/10 text-text-primary hover:border-brand-blue/40"
        >
          <Bot size={12} />
          Analyze In AI
        </button>
      </div>
    </div>
  )
}

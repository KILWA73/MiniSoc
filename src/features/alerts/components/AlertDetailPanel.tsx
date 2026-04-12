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
    <div className="w-72 shrink-0 glass-panel border border-white/5 flex flex-col overflow-y-auto rounded text-[10px]">
      <div className="p-4 border-b border-white/5 flex items-start justify-between gap-2 bg-bg-tertiary/30">
        <div>
          <div className="text-[9px] font-mono text-text-tertiary mb-1">{selected.id}</div>
          <ThreatBadge severity={selected.severity} />
        </div>
        <button onClick={onClose} className="text-text-tertiary hover:text-text-primary mt-0.5" aria-label="Close panel">
          <X size={14} />
        </button>
      </div>

      <div className="p-4 space-y-5 flex-1">
        <div>
          <div className="text-[8px] font-mono text-text-tertiary uppercase mb-1">Rule</div>
          <p className="text-xs font-bold text-text-primary leading-snug">{selected.rule}</p>
        </div>

        {selected.logType && (
          <div>
            <div className="text-[8px] font-mono text-text-tertiary uppercase mb-1">Source</div>
            <span className="text-[8px] font-mono border border-brand-teal/30 bg-brand-teal/10 text-brand-teal rounded px-1.5 py-0.5 uppercase">
              {selected.logType}
            </span>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-[8px] font-mono text-text-tertiary uppercase">Network</div>
          <div className="flex items-center gap-2">
            <span className="text-[8px] font-mono text-text-tertiary w-10">SRC</span>
            <MonoText value={selected.srcIp ?? 'n/a'} color="text-brand-red" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[8px] font-mono text-text-tertiary w-10">DST</span>
            <MonoText value={selected.dstIp ?? 'n/a'} color="text-brand-teal" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[8px] font-mono text-text-tertiary w-10">HOST</span>
            <MonoText value={selected.host ?? 'n/a'} color="text-text-secondary" />
          </div>
        </div>

        <div>
          <div className="text-[8px] font-mono text-text-tertiary uppercase mb-1">Status</div>
          <span className={`text-[8px] font-mono border rounded px-2 py-1 ${STATUS_CONFIG[selected.status].color}`}>
            {STATUS_CONFIG[selected.status].label}
          </span>
        </div>

        <div>
          <div className="text-[8px] font-mono text-text-tertiary uppercase mb-1">Timestamp</div>
          <MonoText value={selected.timestamp} color="text-text-secondary" />
        </div>

        {selected.mitre && selected.mitre.length > 0 && (
          <div>
            <div className="text-[8px] font-mono text-text-tertiary uppercase mb-2">MITRE ATT&CK</div>
            <div className="flex flex-wrap gap-1">
              {selected.mitre.map((tag) => (
                <a
                  key={tag.id}
                  href={`https://attack.mitre.org/techniques/${tag.id.replace('.', '/')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`${tag.name} — ${tag.tactic}`}
                  className="px-1.5 py-0.5 bg-brand-purple/10 border border-brand-purple/30 rounded text-[8px] font-mono text-brand-purple hover:bg-brand-purple/20 transition-colors"
                >
                  {tag.id}
                </a>
              ))}
            </div>
            <div className="mt-2 space-y-1">
              {selected.mitre.map((tag) => (
                <div key={tag.id} className="text-[8px] font-mono text-text-tertiary">
                  <span className="text-brand-purple">{tag.id}</span> — {tag.name}{' '}
                  <span className="text-text-tertiary/60">({tag.tactic})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-white/5 space-y-2">
        <button
          onClick={onConvertToIncident}
          disabled={Boolean(selected.incidentId) || isMutating || !canMutate}
          className="w-full py-2 text-[9px] font-mono bg-brand-blue/90 hover:bg-brand-blue text-white rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          <ArrowUpRight size={12} />
          {selected.incidentId ? `Incident ${selected.incidentId}` : 'Promote to Incident'}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onAcknowledge}
            disabled={isMutating || selected.status === 'acknowledged' || !canMutate}
            className="py-2 text-[9px] font-mono bg-bg-elevated hover:bg-bg-tertiary text-text-secondary rounded flex items-center justify-center gap-1.5 transition-colors border border-white/5 disabled:opacity-50"
          >
            <CheckCircle2 size={11} />
            Acknowledge
          </button>
          <button
            onClick={onInvestigate}
            disabled={isMutating || selected.status === 'investigating' || !canMutate}
            className="py-2 text-[9px] font-mono bg-bg-elevated hover:bg-bg-tertiary text-text-secondary rounded flex items-center justify-center gap-1.5 transition-colors border border-white/5 disabled:opacity-50"
          >
            <ShieldCheck size={11} />
            Investigate
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onResolve}
            disabled={isMutating || selected.status === 'resolved' || !canMutate}
            className="py-2 text-[9px] font-mono bg-bg-elevated hover:bg-bg-tertiary text-text-secondary rounded flex items-center justify-center gap-1.5 transition-colors border border-white/5 disabled:opacity-50"
          >
            <CheckCircle2 size={11} />
            Resolve
          </button>
          <button
            onClick={onAssignToMe}
            disabled={isMutating || !canAssignToMe || !canMutate}
            className="py-2 text-[9px] font-mono bg-bg-elevated hover:bg-bg-tertiary text-text-secondary rounded flex items-center justify-center gap-1.5 transition-colors border border-white/5 disabled:opacity-50"
          >
            <UserPlus size={11} />
            Assign To Me
          </button>
        </div>
        <button
          onClick={onOpenInAI}
          className="w-full py-2 text-[9px] font-mono bg-brand-purple/90 hover:bg-brand-purple text-white rounded flex items-center justify-center gap-2 transition-colors"
        >
          <Bot size={12} />
          Analyze In AI
        </button>
      </div>
    </div>
  )
}

import type { FC } from 'react'
import { Bot, Cpu, ShieldCheck, Zap } from 'lucide-react'

import SectionHeader from './SectionHeader'
import type { QuickAction } from '../../config/quickActions'
import type { AIModel } from '../../types/api'

interface AgentConfigSnapshot {
  model: AIModel
  temperature: number
  systemPrompt: string
}

interface AISettingsPanelProps {
  agentConfig: AgentConfigSnapshot
  quickActions: QuickAction[]
}

const AISettingsPanel: FC<AISettingsPanelProps> = ({ agentConfig, quickActions }) => {
  return (
    <section id="ai-settings-section" className="overflow-hidden rounded-md border border-white/10 bg-bg-secondary/90">
      <SectionHeader
        icon={Bot}
        title="AI Session Settings"
        subtitle="Local analyst-assistant defaults"
        iconClassName="text-brand-purple"
      />

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-md border border-white/10 bg-bg-tertiary/35 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-text-tertiary">
              <Cpu size={12} aria-hidden="true" />
              Model
            </div>
            <div className="mt-2 text-sm font-bold uppercase text-text-primary">{agentConfig.model}</div>
          </div>
          <div className="rounded-md border border-white/10 bg-bg-tertiary/35 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-text-tertiary">
              <ShieldCheck size={12} aria-hidden="true" />
              Temperature
            </div>
            <div className="mt-2 text-sm font-bold text-text-primary">{agentConfig.temperature.toFixed(1)}</div>
          </div>
          <div className="rounded-md border border-white/10 bg-bg-tertiary/35 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-text-tertiary">
              <Zap size={12} aria-hidden="true" />
              Quick Actions
            </div>
            <div className="mt-2 text-sm font-bold text-text-primary">{quickActions.length}</div>
          </div>
        </div>

        <details className="rounded-md border border-brand-blue/20 bg-brand-blue/5 p-4" open>
          <summary className="cursor-pointer text-xs font-medium text-brand-blue">System prompt</summary>
          <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-text-primary">
            {agentConfig.systemPrompt}
          </p>
          <p className="mt-3 text-[10px] font-mono text-text-tertiary">
            These settings stay local to the current browser session.
          </p>
        </details>

        <div className="space-y-2">
          <div className="text-xs font-medium text-text-tertiary">Fixed quick prompts</div>
          {quickActions.length === 0 ? (
            <div role="status" aria-live="polite" className="text-xs text-text-tertiary">
              No quick prompts configured for this session.
            </div>
          ) : (
            quickActions.map((action) => (
              <div key={action.id} className="rounded-md border border-white/10 bg-bg-tertiary/35 p-3">
                <div className="text-xs font-bold text-text-primary">{action.label}</div>
                <div className="mt-1 text-[10px] font-mono leading-4 text-text-tertiary">{action.prompt}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}

export default AISettingsPanel

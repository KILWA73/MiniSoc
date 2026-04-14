import React, { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, PlugZap, RefreshCw, Save } from 'lucide-react'

import StatusBadge from '../shared/StatusBadge'
import { useIntegrationHealth } from '../../hooks/useIntegrationHealth'
import { invalidateRuntimeAdminState } from '../../lib/queryInvalidation'
import { api } from '../../services/api'
import type { IntegrationConfigSummary, IntegrationConfigUpdateInput, IntegrationTestResult } from '../../types/api'

interface DraftState {
  config: Record<string, string>
  secrets: Record<string, string>
}

const SECRET_LABELS: Record<string, string> = {
  api_key: 'API Key',
  api_password: 'API Password',
}

const CATEGORY_ORDER = ['runtime', 'integrations', 'ai_providers', 'threat_intel', 'notifications'] as const

const CATEGORY_LABELS: Record<string, string> = {
  runtime: 'Runtime',
  integrations: 'Integrations',
  ai_providers: 'AI Providers',
  threat_intel: 'Threat Intel',
  notifications: 'Notifications',
}

const ACTIONABILITY_LABELS: Record<string, string> = {
  ready: 'Ready for test and production traffic',
  requires_config: 'Requires configuration updates before test',
  attention: 'Requires operator attention before production use',
  disabled: 'Disabled by operator policy',
}

function toDisplayLabel(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (match) => match.toUpperCase())
}

function formatDate(value?: string | null): string {
  if (!value) {
    return 'Never'
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Unknown'
  }
  return date.toLocaleString()
}

const IntegrationControlPlane: React.FC = () => {
  const queryClient = useQueryClient()
  const [drafts, setDrafts] = useState<Record<string, DraftState>>({})
  const [messages, setMessages] = useState<Record<string, { ok?: string; error?: string }>>({})

  const integrationsQuery = useIntegrationHealth()

  const saveMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: IntegrationConfigUpdateInput }) => {
      const response = await api.put<IntegrationConfigSummary>(`/admin/integrations/${id}`, payload)
      return response.data
    },
    onSuccess: (updated) => {
      setMessages((current) => ({
        ...current,
        [updated.id]: { ok: 'Configuration saved safely.', error: undefined },
      }))
      void invalidateRuntimeAdminState(queryClient)
    },
    onError: (error: any, variables) => {
      setMessages((current) => ({
        ...current,
        [variables.id]: { ok: undefined, error: error?.response?.data?.detail ?? error?.message ?? 'Save failed.' },
      }))
    },
  })

  const testMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.post<IntegrationTestResult>(`/admin/integrations/${id}/test`)
      return response.data
    },
    onSuccess: (result) => {
      setMessages((current) => ({
        ...current,
        [result.id]: { ok: `${result.reason}${result.remediation_hint ? ` ${result.remediation_hint}` : ''}`, error: undefined },
      }))
      void invalidateRuntimeAdminState(queryClient)
    },
    onError: (error: any, id) => {
      setMessages((current) => ({
        ...current,
        [id]: { ok: undefined, error: error?.response?.data?.detail ?? error?.message ?? 'Test failed.' },
      }))
    },
  })

  const toggleMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      const response = await api.post<IntegrationConfigSummary>(`/admin/integrations/${id}/toggle`, { enabled })
      return response.data
    },
    onSuccess: (result) => {
      setMessages((current) => ({
        ...current,
        [result.id]: { ok: result.enabled ? 'Integration enabled.' : 'Integration disabled.', error: undefined },
      }))
      void invalidateRuntimeAdminState(queryClient)
    },
    onError: (error: any, variables) => {
      setMessages((current) => ({
        ...current,
        [variables.id]: { ok: undefined, error: error?.response?.data?.detail ?? error?.message ?? 'Toggle failed.' },
      }))
    },
  })

  const groupedIntegrations = useMemo(() => {
    const integrations = integrationsQuery.data ?? []
    const groups: Record<string, IntegrationConfigSummary[]> = {}
    for (const integration of integrations) {
      groups[integration.category] = groups[integration.category] ?? []
      groups[integration.category].push(integration)
    }
    return groups
  }, [integrationsQuery.data])

  const updateDraft = (id: string, updater: (current: DraftState) => DraftState) => {
    setDrafts((current) => {
      const existing = current[id] ?? { config: {}, secrets: {} }
      return { ...current, [id]: updater(existing) }
    })
  }

  const saveIntegration = async (integration: IntegrationConfigSummary) => {
    const draft = drafts[integration.id] ?? { config: {}, secrets: {} }
    const payload: IntegrationConfigUpdateInput = { config: draft.config, secrets: draft.secrets }
    await saveMutation.mutateAsync({ id: integration.id, payload })
    setDrafts((current) => ({
      ...current,
      [integration.id]: { config: {}, secrets: {} },
    }))
  }

  return (
    <section className="overflow-hidden rounded-md border border-white/10 bg-bg-secondary/90">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-bg-tertiary/50 p-4">
        <div className="flex items-center gap-2">
          <PlugZap size={16} className="text-brand-blue" />
          <h3 className="text-lg font-display font-semibold text-text-primary">Integration Control Plane</h3>
        </div>
        <button type="button" onClick={() => integrationsQuery.refetch()} className="action-button-secondary">
          <RefreshCw size={12} />
          Refresh
        </button>
      </div>

      <div className="space-y-5 p-5">
        {integrationsQuery.isLoading && <div className="text-sm text-text-tertiary">Loading integrations...</div>}
        {integrationsQuery.isError && (
          <div className="rounded border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-xs text-brand-red">
            Failed to load integrations.
          </div>
        )}

        {CATEGORY_ORDER.map((category) => {
          const categoryIntegrations = groupedIntegrations[category] ?? []
          return (
            <div key={category} className="space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-wide text-text-tertiary">{CATEGORY_LABELS[category] ?? category}</h4>
              {categoryIntegrations.length === 0 && (
                <div className="rounded border border-white/10 bg-bg-tertiary/20 px-3 py-2 text-xs text-text-tertiary">
                  No integrations configured in this group yet.
                </div>
              )}
              {categoryIntegrations.map((integration) => {
                const draft = drafts[integration.id] ?? { config: {}, secrets: {} }
                const feedback = messages[integration.id]
                const isDesktopLocked = integration.config_owner === 'electron-secure-config' && integration.id !== 'ai_default'
                return (
                  <article key={integration.id} className="rounded-md border border-white/10 bg-bg-tertiary/35 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="text-sm font-semibold text-text-primary">{integration.name}</h5>
                          <StatusBadge status={integration.state} />
                          <StatusBadge status={integration.enabled ? 'enabled' : 'disabled'} />
                        </div>
                        <p className="mt-1 text-xs text-text-tertiary">{integration.reason ?? 'No status reason available.'}</p>
                        <p className="mt-1 text-[11px] text-text-tertiary">
                          Actionability: {ACTIONABILITY_LABELS[integration.actionability] ?? integration.actionability}
                        </p>
                        {integration.remediation_hint && (
                          <p className="mt-1 text-[11px] text-brand-amber">Remediation: {integration.remediation_hint}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="action-button-secondary px-3 py-1.5 text-xs"
                          onClick={() => toggleMutation.mutate({ id: integration.id, enabled: !integration.enabled })}
                        >
                          {integration.enabled ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          className="action-button-secondary px-3 py-1.5 text-xs"
                          onClick={() => testMutation.mutate(integration.id)}
                          disabled={testMutation.isPending || !integration.enabled || !integration.supports_test_connection}
                        >
                          Test Connection
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
                      {Object.entries(integration.config).map(([key, value]) => (
                        <label key={`${integration.id}-${key}`} className="block">
                          <span className="text-[10px] font-mono uppercase text-text-tertiary">{toDisplayLabel(key)}</span>
                          <input
                            value={String(draft.config[key] ?? value ?? '')}
                            onChange={(event) => {
                              const nextValue = event.target.value
                              updateDraft(integration.id, (current) => ({
                                ...current,
                                config: { ...current.config, [key]: nextValue },
                              }))
                            }}
                            className="field-control mt-1 w-full font-mono text-xs"
                            disabled={isDesktopLocked}
                          />
                        </label>
                      ))}

                      {Object.entries(integration.secret_flags).map(([key, configured]) => (
                        <label key={`${integration.id}-secret-${key}`} className="block">
                          <span className="text-[10px] font-mono uppercase text-text-tertiary">
                            {SECRET_LABELS[key] ?? toDisplayLabel(key)} {configured ? '(configured)' : '(not configured)'}
                          </span>
                          <input
                            type="password"
                            value={draft.secrets[key] ?? ''}
                            onChange={(event) => {
                              const nextValue = event.target.value
                              updateDraft(integration.id, (current) => ({
                                ...current,
                                secrets: { ...current.secrets, [key]: nextValue },
                              }))
                            }}
                            className="field-control mt-1 w-full font-mono text-xs"
                            placeholder="Enter new value to rotate"
                            disabled={isDesktopLocked}
                          />
                        </label>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-text-tertiary">
                      <span>Last checked: {formatDate(integration.last_checked_at)}</span>
                      <span>Last success: {formatDate(integration.last_success_at)}</span>
                    </div>

                    {isDesktopLocked && (
                      <div className="mt-3 rounded border border-brand-amber/30 bg-brand-amber/10 px-3 py-2 text-xs text-brand-amber">
                        This integration is owned by Electron secure storage in desktop mode. Update values from Desktop Runtime panel.
                      </div>
                    )}

                    {feedback?.error && (
                      <div className="mt-3 rounded border border-brand-red/30 bg-brand-red/10 px-3 py-2 text-xs text-brand-red">
                        {feedback.error}
                      </div>
                    )}
                    {feedback?.ok && (
                      <div className="mt-3 flex items-center gap-2 rounded border border-brand-green/30 bg-brand-green/10 px-3 py-2 text-xs text-brand-green">
                        <CheckCircle2 size={12} />
                        {feedback.ok}
                      </div>
                    )}

                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        className="action-button-primary px-3 py-1.5 text-xs"
                        onClick={() => { void saveIntegration(integration) }}
                        disabled={saveMutation.isPending || isDesktopLocked}
                      >
                        <Save size={12} />
                        Save Settings
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default IntegrationControlPlane

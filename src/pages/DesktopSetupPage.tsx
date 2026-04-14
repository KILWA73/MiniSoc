import React, { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, ChevronLeft, ChevronRight, LockKeyhole, ServerCog, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { loadDesktopConfig, loadDesktopSetupStatus, saveDesktopConfig } from '../lib/desktopConfig'
import { queryKeys } from '../lib/queryKeys'
import type { AIModel, DesktopConfigInput } from '../types/api'

interface SetupFormState extends DesktopConfigInput {
  confirm_admin_password: string
}

const inputClassName =
  'field-control w-full font-mono text-xs'

const STEPS = ['Account', 'OpenSearch & Wazuh', 'AI providers', 'Review'] as const

function remediationForBlockedReason(reason?: string | null): string {
  const normalized = (reason ?? '').toLowerCase()
  if (normalized.includes('startup_timeout') || normalized.includes('did not become healthy')) {
    return 'The embedded backend did not become healthy in time. Check backend.log, then retry launch.'
  }
  if (normalized.includes('restart_failed') || normalized.includes('restart failed')) {
    return 'A backend restart failed. Correct runtime configuration or dependency errors, then retry.'
  }
  return 'Enable OS-backed secure storage, then relaunch MiniSOC. Use insecure fallback only for local debug sessions.'
}

const DesktopSetupPage: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [formState, setFormState] = useState<SetupFormState | null>(null)
  const [error, setError] = useState('')
  const [step, setStep] = useState(0)

  const setupStatusQuery = useQuery({
    queryKey: queryKeys.desktop.setupStatus,
    queryFn: loadDesktopSetupStatus,
  })

  const configQuery = useQuery({
    queryKey: queryKeys.desktop.config,
    queryFn: loadDesktopConfig,
    enabled: setupStatusQuery.isSuccess && setupStatusQuery.data.available,
  })

  useEffect(() => {
    if (!configQuery.data) {
      return
    }

    setFormState({
      default_ai_model: configQuery.data.default_ai_model,
      open_search_host: configQuery.data.open_search_host,
      open_search_port: configQuery.data.open_search_port,
      open_search_use_ssl: configQuery.data.open_search_use_ssl,
      open_search_verify_certs: configQuery.data.open_search_verify_certs,
      open_search_ssl_assert_hostname: configQuery.data.open_search_ssl_assert_hostname,
      open_search_ssl_show_warn: configQuery.data.open_search_ssl_show_warn ?? false,
      open_search_timeout_seconds: configQuery.data.open_search_timeout_seconds,
      wazuh_manager_url: configQuery.data.wazuh_manager_url,
      wazuh_api_username: configQuery.data.wazuh_api_username ?? '',
      wazuh_api_password: '',
      wazuh_api_verify_ssl: configQuery.data.wazuh_api_verify_ssl ?? true,
      wazuh_api_timeout_seconds: configQuery.data.wazuh_api_timeout_seconds ?? 5,
      ollama_base_url: configQuery.data.ollama_base_url,
      groq_api_key: '',
      gemini_api_key: '',
      demo_admin_password: '',
      confirm_admin_password: '',
      setup_completed: true,
    })
  }, [configQuery.data])

  const completeSetupMutation = useMutation({
    mutationFn: async (payload: DesktopConfigInput) => saveDesktopConfig(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.desktop.setupStatus })
      await queryClient.invalidateQueries({ queryKey: queryKeys.desktop.config })
      navigate('/login', { replace: true })
    },
  })

  const updateField = <K extends keyof SetupFormState>(key: K, value: SetupFormState[K]) => {
    setFormState((current) => (current ? { ...current, [key]: value } : current))
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!formState) {
      return
    }

    setError('')

    if (!formState.demo_admin_password || !formState.confirm_admin_password) {
      setError('Choose an admin password before completing setup.')
      return
    }

    if (formState.demo_admin_password !== formState.confirm_admin_password) {
      setError('Admin password confirmation does not match.')
      return
    }

    completeSetupMutation.mutate({
      ...formState,
      demo_admin_password: formState.demo_admin_password,
      setup_completed: true,
    })
  }

  const goNext = () => {
    setError('')
    if (step === 0) {
      if (!formState?.demo_admin_password || !formState.confirm_admin_password) {
        setError('Choose and confirm an administrator password.')
        return
      }
      if (formState.demo_admin_password !== formState.confirm_admin_password) {
        setError('Password confirmation does not match.')
        return
      }
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  const goBack = () => {
    setError('')
    setStep((s) => Math.max(s - 1, 0))
  }

  const canWriteDesktopSecrets = Boolean(
    setupStatusQuery.data?.secrets_protected || setupStatusQuery.data?.insecure_storage_allowed
  )

  if (setupStatusQuery.isLoading || !setupStatusQuery.data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary text-sm font-medium text-brand-blue">
        Preparing secure local deployment...
      </div>
    )
  }

  if (!setupStatusQuery.data.available) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary px-6 text-text-primary">
        <section className="max-w-2xl rounded-md border border-brand-red/30 bg-bg-secondary/90 p-8">
          <div className="flex items-center gap-3 text-brand-red">
            <LockKeyhole size={18} />
            <span className="text-sm font-semibold">Desktop setup blocked</span>
          </div>
          <h1 className="mt-6 text-3xl font-display font-semibold text-white">
            Secure storage is unavailable
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-text-secondary">
            MiniSOC will not persist desktop signing or administrator secrets without OS-backed secret protection.
            For local debugging only, restart with <span className="font-mono text-brand-blue">MINISOC_ALLOW_INSECURE_DESKTOP_STORAGE=1</span>.
          </p>
          <p className="mt-4 rounded-md bg-bg-primary/70 p-3 text-xs font-mono text-brand-red">
            {setupStatusQuery.data.blocked_reason || 'Electron safeStorage is unavailable.'}
          </p>
          <p className="mt-3 text-xs text-text-secondary">
            {remediationForBlockedReason(setupStatusQuery.data.blocked_reason)}
          </p>
        </section>
      </div>
    )
  }

  if (configQuery.isLoading || !formState) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary text-sm font-medium text-brand-blue">
        Loading desktop configuration...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-10 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)]">
          <section className="rounded-md border border-white/10 bg-bg-secondary/90 p-8">
            <div className="flex items-center gap-3 text-brand-blue">
              <ShieldCheck size={18} />
              <span className="text-sm font-semibold">First-run secure setup</span>
            </div>

            <h1 className="mt-6 text-4xl font-display font-semibold text-white">
              Finalize Your Desktop Deployment
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-text-secondary">
              Guided setup encrypts desktop secrets at rest when the OS supports it, sets the administrator password, and
              optionally points MiniSOC at OpenSearch (for live alert documents), the Wazuh API (for optional manager
              telemetry only), and AI providers. See <span className="text-brand-blue">docs/security/desktop-security.md</span> in
              the repository for limitations (including backend process environment exposure).
            </p>

            <ol className="mt-6 flex flex-wrap gap-2">
              {STEPS.map((label, i) => (
                <li
                  key={label}
                  className={`rounded-md px-3 py-1 text-xs font-medium ${
                    i === step ? 'bg-brand-blue text-white' : i < step ? 'bg-brand-green/20 text-brand-green' : 'bg-bg-primary text-text-tertiary'
                  }`}
                >
                  {i + 1}. {label}
                </li>
              ))}
            </ol>

            <div className="mt-8 space-y-4">
              <div className="rounded-md border border-brand-blue/20 bg-brand-blue/10 p-4">
                <div className="text-xs font-medium text-brand-blue">Admin account</div>
                <div className="mt-2 text-sm font-bold text-white">{setupStatusQuery.data.seeded_admin_email}</div>
                <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                  This local administrator is created or updated when the backend restarts with your saved configuration.
                </p>
              </div>

              <div className="rounded-md border border-brand-green/20 bg-brand-green/10 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-brand-green">
                  <LockKeyhole size={12} />
                  Secret protection
                </div>
                <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                  {setupStatusQuery.data.secrets_protected
                    ? 'Sensitive desktop fields are encrypted at rest via the OS secure store (see docs/security/desktop-security.md).'
                    : setupStatusQuery.data.insecure_storage_allowed
                      ? 'Insecure plaintext fallback is enabled for local debugging only. Do not distribute this build.'
                      : 'Secure storage is unavailable. Do not use this build for sensitive data until OS secret protection is active.'}
                </p>
              </div>

              <div className="rounded-md border border-white/10 bg-bg-primary/60 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-text-tertiary">
                  <ServerCog size={12} />
                  Optional data sources
                </div>
                <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                  <strong>OpenSearch</strong> supplies alert documents when reachable; otherwise the UI uses a built-in
                  fallback feed. <strong>Wazuh API</strong> credentials enable optional manager/agent telemetry in System
                  Health - they do not replace a full SIEM deployment.
                </p>
              </div>
            </div>
          </section>

          <form onSubmit={handleSubmit} className="rounded-md border border-white/10 bg-bg-secondary/90 p-8">
            <div className="mb-6 text-sm font-medium text-text-tertiary">
              Step {step + 1} of {STEPS.length} - {STEPS[step]}
            </div>

            <div className="grid gap-6">
              {step === 0 && (
                <section className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="text-xs font-medium text-text-tertiary">
                      Administrator password
                    </label>
                    <input
                      type="password"
                      value={formState.demo_admin_password}
                      onChange={(event) => updateField('demo_admin_password', event.target.value)}
                      className={`${inputClassName} mt-2`}
                      placeholder="At least 12 characters"
                      autoComplete="new-password"
                      data-testid="setup-admin-password"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-xs font-medium text-text-tertiary">
                      Confirm password
                    </label>
                    <input
                      type="password"
                      value={formState.confirm_admin_password}
                      onChange={(event) => updateField('confirm_admin_password', event.target.value)}
                      className={`${inputClassName} mt-2`}
                      placeholder="Repeat the password"
                      autoComplete="new-password"
                    />
                  </div>
                </section>
              )}

              {step === 1 && (
                <>
                  <section className="grid gap-4 md:grid-cols-[minmax(0,1fr)_120px]">
                    <div>
                      <label className="text-xs font-medium text-text-tertiary">
                        OpenSearch host
                      </label>
                      <input
                        value={formState.open_search_host}
                        onChange={(event) => updateField('open_search_host', event.target.value)}
                        className={`${inputClassName} mt-2`}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-text-tertiary">Port</label>
                      <input
                        type="number"
                        value={formState.open_search_port}
                        onChange={(event) => updateField('open_search_port', Number(event.target.value))}
                        className={`${inputClassName} mt-2`}
                      />
                    </div>
                  </section>

                  <section>
                    <label className="text-xs font-medium text-text-tertiary">
                      OpenSearch timeout (seconds)
                    </label>
                    <input
                      type="number"
                      min={0.5}
                      max={30}
                      step={0.5}
                      value={formState.open_search_timeout_seconds}
                      onChange={(event) => updateField('open_search_timeout_seconds', Number(event.target.value))}
                      className={`${inputClassName} mt-2 max-w-[200px]`}
                    />
                  </section>

                  <section className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                    <label className="flex items-center gap-2 rounded-md border border-white/10 bg-bg-primary/60 px-3 py-3 text-xs font-medium text-text-secondary">
                      <input
                        type="checkbox"
                        checked={formState.open_search_use_ssl}
                        onChange={(event) => updateField('open_search_use_ssl', event.target.checked)}
                      />
                      OpenSearch SSL
                    </label>
                    <label className="flex items-center gap-2 rounded-md border border-white/10 bg-bg-primary/60 px-3 py-3 text-xs font-medium text-text-secondary">
                      <input
                        type="checkbox"
                        checked={formState.open_search_verify_certs}
                        onChange={(event) => updateField('open_search_verify_certs', event.target.checked)}
                      />
                      Verify certs
                    </label>
                    <label className="flex items-center gap-2 rounded-md border border-white/10 bg-bg-primary/60 px-3 py-3 text-xs font-medium text-text-secondary">
                      <input
                        type="checkbox"
                        checked={formState.open_search_ssl_assert_hostname}
                        onChange={(event) => updateField('open_search_ssl_assert_hostname', event.target.checked)}
                      />
                      Assert hostname
                    </label>
                    <label className="flex items-center gap-2 rounded-md border border-white/10 bg-bg-primary/60 px-3 py-3 text-xs font-medium text-text-secondary">
                      <input
                        type="checkbox"
                        checked={formState.open_search_ssl_show_warn}
                        onChange={(event) => updateField('open_search_ssl_show_warn', event.target.checked)}
                      />
                      SSL warnings
                    </label>
                  </section>

                  <section className="grid gap-4 md:grid-cols-[minmax(0,1fr)_140px]">
                    <div>
                      <label className="text-xs font-medium text-text-tertiary">
                        Wazuh manager URL (telemetry)
                      </label>
                      <input
                        value={formState.wazuh_manager_url}
                        onChange={(event) => updateField('wazuh_manager_url', event.target.value)}
                        className={`${inputClassName} mt-2`}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-text-tertiary">
                        API timeout
                      </label>
                      <input
                        type="number"
                        min={0.5}
                        max={30}
                        step={0.5}
                        value={formState.wazuh_api_timeout_seconds}
                        onChange={(event) => updateField('wazuh_api_timeout_seconds', Number(event.target.value))}
                        className={`${inputClassName} mt-2`}
                      />
                    </div>
                  </section>

                  <section className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium text-text-tertiary">
                        Wazuh API username (optional)
                      </label>
                      <input
                        value={formState.wazuh_api_username}
                        onChange={(event) => updateField('wazuh_api_username', event.target.value)}
                        className={`${inputClassName} mt-2`}
                        placeholder="Optional"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-text-tertiary">
                        Wazuh API password (optional)
                      </label>
                      <input
                        type="password"
                        value={formState.wazuh_api_password ?? ''}
                        onChange={(event) => updateField('wazuh_api_password', event.target.value)}
                        className={`${inputClassName} mt-2`}
                        placeholder="Optional"
                      />
                    </div>
                  </section>

                  <label className="flex w-fit items-center gap-2 rounded-md border border-white/10 bg-bg-primary/60 px-3 py-3 text-xs font-medium text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.wazuh_api_verify_ssl}
                      onChange={(event) => updateField('wazuh_api_verify_ssl', event.target.checked)}
                    />
                    Wazuh API SSL
                  </label>
                </>
              )}

              {step === 2 && (
                <section className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium text-text-tertiary">
                      Default AI model
                    </label>
                    <select
                      value={formState.default_ai_model}
                      onChange={(event) => updateField('default_ai_model', event.target.value as AIModel)}
                      className={`${inputClassName} mt-2`}
                    >
                      <option value="groq">Groq</option>
                      <option value="gemini">Gemini</option>
                      <option value="ollama">Ollama</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-text-tertiary">
                      Ollama base URL
                    </label>
                    <input
                      value={formState.ollama_base_url}
                      onChange={(event) => updateField('ollama_base_url', event.target.value)}
                      className={`${inputClassName} mt-2`}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-text-tertiary">
                      Groq API key (optional)
                    </label>
                    <input
                      type="password"
                      value={formState.groq_api_key ?? ''}
                      onChange={(event) => updateField('groq_api_key', event.target.value)}
                      className={`${inputClassName} mt-2`}
                      placeholder="Optional"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-text-tertiary">
                      Gemini API key (optional)
                    </label>
                    <input
                      type="password"
                      value={formState.gemini_api_key ?? ''}
                      onChange={(event) => updateField('gemini_api_key', event.target.value)}
                      className={`${inputClassName} mt-2`}
                      placeholder="Optional"
                    />
                  </div>
                </section>
              )}

              {step === 3 && (
                <section className="space-y-3 rounded-md border border-white/10 bg-bg-primary/40 p-4 text-xs font-mono text-text-secondary">
                  <div>
                    <span className="text-text-tertiary">Admin email:</span> {setupStatusQuery.data.seeded_admin_email}
                  </div>
                  <div>
                    <span className="text-text-tertiary">OpenSearch:</span> {formState.open_search_host}:
                    {formState.open_search_port}
                  </div>
                  <div>
                    <span className="text-text-tertiary">Wazuh manager:</span> {formState.wazuh_manager_url}
                  </div>
                  <div>
                    <span className="text-text-tertiary">Default AI:</span> {formState.default_ai_model} / Ollama{' '}
                    {formState.ollama_base_url}
                  </div>
                  <p className="pt-2 text-xs leading-relaxed text-text-tertiary">
                    Completing setup saves configuration, restarts the embedded backend, and sends you to the login screen.
                  </p>
                </section>
              )}

              {error && (
                <div className="rounded-md border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-xs font-mono text-brand-red">
                  {error}
                </div>
              )}

              {completeSetupMutation.isError && (
                <div className="rounded-md border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-xs font-mono text-brand-red">
                  {(completeSetupMutation.error as Error).message || 'Desktop setup failed.'}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={step === 0}
                  className="action-button-secondary"
                >
                  <ChevronLeft size={14} /> Back
                </button>

                {step < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="action-button-primary"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={completeSetupMutation.isPending || !canWriteDesktopSecrets}
                    className="action-button-primary px-5 py-3"
                    data-testid="setup-complete"
                  >
                    {completeSetupMutation.isPending ? (
                      <>Restarting secure runtime...</>
                    ) : (
                      <>
                        <CheckCircle2 size={14} />
                        Complete secure setup
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default DesktopSetupPage

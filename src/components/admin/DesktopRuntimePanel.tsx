import React, { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Bot, Database, HardDriveDownload, LockKeyhole, RefreshCw, ServerCog } from 'lucide-react'

import { loadDesktopConfig, saveDesktopConfig } from '../../lib/desktopConfig'
import { api } from '../../services/api'
import type { DesktopConfigInput, RuntimeStatus } from '../../types/api'

type FormState = DesktopConfigInput

const fieldClassName =
  'w-full rounded border border-white/10 bg-bg-secondary px-3 py-2 text-xs font-mono text-text-primary outline-none transition focus:border-brand-blue/50'

const DesktopRuntimePanel: React.FC = () => {
  const queryClient = useQueryClient()
  const [formState, setFormState] = useState<FormState | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  const { data: runtimeStatus } = useQuery({
    queryKey: ['runtime-status'],
    queryFn: async () => {
      const response = await api.get<RuntimeStatus>('/runtime/status')
      return response.data
    },
    staleTime: 30_000,
  })

  const { data: desktopConfig, isLoading } = useQuery({
    queryKey: ['admin-desktop-config'],
    queryFn: loadDesktopConfig,
  })

  useEffect(() => {
    if (!desktopConfig) {
      return
    }

    setFormState({
      default_ai_model: desktopConfig.default_ai_model,
      open_search_host: desktopConfig.open_search_host,
      open_search_port: desktopConfig.open_search_port,
      open_search_use_ssl: desktopConfig.open_search_use_ssl,
      open_search_verify_certs: desktopConfig.open_search_verify_certs,
      open_search_ssl_assert_hostname: desktopConfig.open_search_ssl_assert_hostname,
      open_search_ssl_show_warn: desktopConfig.open_search_ssl_show_warn ?? false,
      open_search_timeout_seconds: desktopConfig.open_search_timeout_seconds,
      wazuh_manager_url: desktopConfig.wazuh_manager_url,
      wazuh_api_username: desktopConfig.wazuh_api_username ?? '',
      wazuh_api_password: '',
      wazuh_api_verify_ssl: desktopConfig.wazuh_api_verify_ssl ?? false,
      wazuh_api_timeout_seconds: desktopConfig.wazuh_api_timeout_seconds ?? 5,
      ollama_base_url: desktopConfig.ollama_base_url,
      groq_api_key: '',
      gemini_api_key: '',
      demo_admin_password: '',
      setup_completed: desktopConfig.setup_completed ?? true,
    })
  }, [desktopConfig])

  const handleInputChange = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setFormState((current) => {
      if (!current) {
        return current
      }
      return { ...current, [key]: value }
    })
  }

  const resetForm = () => {
    if (!desktopConfig) {
      return
    }

    setSaveError('')
    setSaveMessage('')
    setFormState({
      default_ai_model: desktopConfig.default_ai_model,
      open_search_host: desktopConfig.open_search_host,
      open_search_port: desktopConfig.open_search_port,
      open_search_use_ssl: desktopConfig.open_search_use_ssl,
      open_search_verify_certs: desktopConfig.open_search_verify_certs,
      open_search_ssl_assert_hostname: desktopConfig.open_search_ssl_assert_hostname,
      open_search_ssl_show_warn: desktopConfig.open_search_ssl_show_warn ?? false,
      open_search_timeout_seconds: desktopConfig.open_search_timeout_seconds,
      wazuh_manager_url: desktopConfig.wazuh_manager_url,
      wazuh_api_username: desktopConfig.wazuh_api_username ?? '',
      wazuh_api_password: '',
      wazuh_api_verify_ssl: desktopConfig.wazuh_api_verify_ssl ?? false,
      wazuh_api_timeout_seconds: desktopConfig.wazuh_api_timeout_seconds ?? 5,
      ollama_base_url: desktopConfig.ollama_base_url,
      groq_api_key: '',
      gemini_api_key: '',
      demo_admin_password: '',
      setup_completed: desktopConfig.setup_completed ?? true,
    })
  }

  const saveConfig = async () => {
    if (!formState) {
      return
    }

    setIsSaving(true)
    setSaveError('')
    setSaveMessage('')

    try {
      await saveDesktopConfig(formState)
      setSaveMessage('Desktop settings were saved through the secure runtime channel and the local backend was restarted automatically.')
      setFormState((current) =>
        current
          ? {
              ...current,
              groq_api_key: '',
              gemini_api_key: '',
              wazuh_api_password: '',
              demo_admin_password: '',
            }
          : current
      )
      await queryClient.invalidateQueries({ queryKey: ['admin-desktop-config'] })
      await queryClient.invalidateQueries({ queryKey: ['runtime-status'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-modules'] })
    } catch (error: any) {
      setSaveError(error?.message || error.response?.data?.detail || 'Unable to save desktop settings.')
    } finally {
      setIsSaving(false)
    }
  }

  const badgeClassName = runtimeStatus?.degraded
    ? 'border border-amber-400/20 bg-amber-400/10 text-amber-200'
    : 'border border-brand-green/20 bg-brand-green/10 text-brand-green'

  return (
    <section className="glass-panel border border-white/5 overflow-hidden">
      <div className="p-4 border-b border-white/5 bg-bg-tertiary/40 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ServerCog size={16} className="text-brand-blue" />
          <h3 className="text-sm font-display font-bold text-text-primary uppercase tracking-widest">
            Desktop Runtime
          </h3>
        </div>
        <span className={`px-2 py-1 text-[9px] font-mono uppercase rounded ${badgeClassName}`}>
          {runtimeStatus?.mode ?? 'desktop'} // {runtimeStatus?.database ?? 'unknown'}
        </span>
      </div>

      <div className="p-5 space-y-5">
        {isLoading && <div className="text-[10px] font-mono text-text-tertiary">Loading desktop runtime settings...</div>}

        {!isLoading && desktopConfig?.desktop_enabled === false && (
          <div className="rounded border border-white/10 bg-bg-secondary/40 p-4">
            <div className="text-xs font-bold text-text-primary">Desktop settings are unavailable in web mode.</div>
            <p className="mt-2 text-[10px] font-mono leading-relaxed text-text-tertiary">
              Web development mode uses environment files and service startup commands directly. Launch MiniSOC through
              Electron to use the self-contained desktop runtime.
            </p>
          </div>
        )}

        {!isLoading && desktopConfig?.desktop_enabled && formState && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="rounded border border-white/10 bg-bg-secondary/30 p-4">
                <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-text-tertiary">
                  <Database size={12} />
                  Local Runtime
                </div>
                <div className="mt-2 text-sm font-bold text-text-primary uppercase">{runtimeStatus?.database ?? 'sqlite'}</div>
                <div className="mt-2 text-[10px] font-mono text-text-tertiary">
                  Seeded admin: {desktopConfig.seeded_admin_email}
                </div>
              </div>

              <div className="rounded border border-white/10 bg-bg-secondary/30 p-4">
                <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-text-tertiary">
                  <Bot size={12} />
                  AI Default
                </div>
                <div className="mt-2 text-sm font-bold text-text-primary uppercase">{desktopConfig.default_ai_model}</div>
                <div className="mt-2 text-[10px] font-mono text-text-tertiary">
                  Config source: {runtimeStatus?.config_source ?? 'electron-secure-config'}
                </div>
              </div>

              <div className="rounded border border-white/10 bg-bg-secondary/30 p-4">
                <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-text-tertiary">
                  <LockKeyhole size={12} />
                  Secret Storage
                </div>
                <div className="mt-2 text-sm font-bold text-text-primary uppercase">
                  {desktopConfig.secrets_protected ? 'protected' : 'unprotected'}
                </div>
                <div className="mt-2 text-[10px] font-mono text-text-tertiary">
                  {desktopConfig.setup_completed ? 'Setup complete' : 'Setup pending'}
                </div>
              </div>

              <div className="rounded border border-white/10 bg-bg-secondary/30 p-4">
                <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-text-tertiary">
                  <HardDriveDownload size={12} />
                  Runtime Files
                </div>
                <div className="mt-2 text-[10px] font-mono text-brand-blue break-all">{desktopConfig.config_path}</div>
                <div className="mt-2 text-[10px] font-mono text-text-tertiary break-all">{desktopConfig.backend_log_path}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">Default AI Model</label>
                  <select
                    value={formState.default_ai_model}
                    onChange={(event) =>
                      handleInputChange('default_ai_model', event.target.value as FormState['default_ai_model'])
                    }
                    className={`${fieldClassName} mt-2`}
                  >
                    <option value="groq">Groq</option>
                    <option value="gemini">Gemini</option>
                    <option value="ollama">Ollama</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">Rotate Admin Password</label>
                  <input
                    type="password"
                    value={formState.demo_admin_password ?? ''}
                    onChange={(event) => handleInputChange('demo_admin_password', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                    placeholder={
                      desktopConfig.demo_admin_password_configured
                        ? 'Leave blank to keep the current password'
                        : 'Required'
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_120px]">
                  <div>
                    <label className="text-[10px] font-mono uppercase text-text-tertiary">OpenSearch Host</label>
                    <input
                      value={formState.open_search_host}
                      onChange={(event) => handleInputChange('open_search_host', event.target.value)}
                      className={`${fieldClassName} mt-2`}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-text-tertiary">Port</label>
                    <input
                      type="number"
                      value={formState.open_search_port}
                      onChange={(event) => handleInputChange('open_search_port', Number(event.target.value))}
                      className={`${fieldClassName} mt-2`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_140px]">
                  <div>
                    <label className="text-[10px] font-mono uppercase text-text-tertiary">Wazuh Manager URL</label>
                    <input
                      value={formState.wazuh_manager_url}
                      onChange={(event) => handleInputChange('wazuh_manager_url', event.target.value)}
                      className={`${fieldClassName} mt-2`}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-text-tertiary">Wazuh Timeout (s)</label>
                    <input
                      type="number"
                      min={0.5}
                      max={30}
                      step={0.5}
                      value={formState.wazuh_api_timeout_seconds}
                      onChange={(event) => handleInputChange('wazuh_api_timeout_seconds', Number(event.target.value))}
                      className={`${fieldClassName} mt-2`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="flex items-center gap-2 rounded border border-white/10 bg-bg-secondary/30 px-3 py-2 text-[10px] font-mono uppercase text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.open_search_use_ssl}
                      onChange={(event) => handleInputChange('open_search_use_ssl', event.target.checked)}
                    />
                    SSL
                  </label>
                  <label className="flex items-center gap-2 rounded border border-white/10 bg-bg-secondary/30 px-3 py-2 text-[10px] font-mono uppercase text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.open_search_verify_certs}
                      onChange={(event) => handleInputChange('open_search_verify_certs', event.target.checked)}
                    />
                    Verify Certs
                  </label>
                  <label className="flex items-center gap-2 rounded border border-white/10 bg-bg-secondary/30 px-3 py-2 text-[10px] font-mono uppercase text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.open_search_ssl_assert_hostname}
                      onChange={(event) =>
                        handleInputChange('open_search_ssl_assert_hostname', event.target.checked)
                      }
                    />
                    Assert Hostname
                  </label>
                  <label className="flex items-center gap-2 rounded border border-white/10 bg-bg-secondary/30 px-3 py-2 text-[10px] font-mono uppercase text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.open_search_ssl_show_warn}
                      onChange={(event) =>
                        handleInputChange('open_search_ssl_show_warn', event.target.checked)
                      }
                    />
                    SSL Warnings
                  </label>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">Ollama Base URL</label>
                  <input
                    value={formState.ollama_base_url}
                    onChange={(event) => handleInputChange('ollama_base_url', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">
                    Wazuh API Username {(desktopConfig.wazuh_api_username ?? '') ? '(configured)' : '(optional)'}
                  </label>
                  <input
                    value={formState.wazuh_api_username}
                    onChange={(event) => handleInputChange('wazuh_api_username', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                    placeholder="Optional"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">
                    Wazuh API Password {desktopConfig.wazuh_api_password_configured ? '(configured)' : '(optional)'}
                  </label>
                  <input
                    type="password"
                    value={formState.wazuh_api_password ?? ''}
                    placeholder={
                      desktopConfig.wazuh_api_password_configured
                        ? 'Enter a new value to replace the current password'
                        : 'Optional'
                    }
                    onChange={(event) => handleInputChange('wazuh_api_password', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">
                    Groq API Key {desktopConfig.groq_api_key_configured ? '(configured)' : '(optional)'}
                  </label>
                  <input
                    type="password"
                    value={formState.groq_api_key ?? ''}
                    placeholder={
                      desktopConfig.groq_api_key_configured
                        ? 'Enter a new value to replace the current key'
                        : 'Optional'
                    }
                    onChange={(event) => handleInputChange('groq_api_key', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-text-tertiary">
                    Gemini API Key {desktopConfig.gemini_api_key_configured ? '(configured)' : '(optional)'}
                  </label>
                  <input
                    type="password"
                    value={formState.gemini_api_key ?? ''}
                    placeholder={
                      desktopConfig.gemini_api_key_configured
                        ? 'Enter a new value to replace the current key'
                        : 'Optional'
                    }
                    onChange={(event) => handleInputChange('gemini_api_key', event.target.value)}
                    className={`${fieldClassName} mt-2`}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex items-center gap-2 rounded border border-white/10 bg-bg-secondary/30 px-3 py-2 text-[10px] font-mono uppercase text-text-secondary">
                    <input
                      type="checkbox"
                      checked={formState.wazuh_api_verify_ssl}
                      onChange={(event) => handleInputChange('wazuh_api_verify_ssl', event.target.checked)}
                    />
                    Wazuh SSL
                  </label>
                  <label className="flex items-center gap-2 rounded border border-brand-green/20 bg-brand-green/5 px-3 py-2 text-[10px] font-mono uppercase text-brand-green">
                    <input checked={desktopConfig.secrets_protected ?? false} readOnly type="checkbox" />
                    Protected
                  </label>
                </div>

                <div className="rounded border border-brand-blue/20 bg-brand-blue/5 p-4">
                  <div className="text-[10px] font-mono uppercase text-brand-blue">Secure Desktop Runtime</div>
                  <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                    Desktop configuration changes are written through Electron and sensitive values are encrypted at rest
                    when the OS supports it (see docs/security/desktop-security.md). The local backend still receives secrets via
                    environment variables. MiniSOC restarts its embedded backend automatically after you save.
                  </p>
                </div>
              </div>
            </div>

            {saveError && (
              <div className="rounded border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-[10px] font-mono text-brand-red">
                {saveError}
              </div>
            )}

            {saveMessage && (
              <div className="rounded border border-brand-green/30 bg-brand-green/10 px-4 py-3 text-[10px] font-mono text-brand-green">
                {saveMessage}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 text-[10px] font-mono uppercase tracking-widest text-text-secondary border border-white/10 rounded hover:border-brand-blue/40 hover:text-brand-blue transition-colors"
              >
                Reset Form
              </button>
              <button
                type="button"
                onClick={saveConfig}
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded bg-brand-blue px-4 py-2 text-[10px] font-mono uppercase tracking-widest text-white transition-colors hover:bg-brand-blue/80 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw size={12} className={isSaving ? 'animate-spin' : ''} />
                {isSaving ? 'Applying' : 'Save Desktop Settings'}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default DesktopRuntimePanel

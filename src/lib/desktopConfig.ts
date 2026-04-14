import { api } from '../services/api'
import type { DesktopConfig, DesktopConfigInput, DesktopSetupStatus } from '../types/api'
import { isDesktopApp } from './runtime'

function normalizeDesktopRuntimeError(error: unknown, fallback: string): Error {
  const message = error instanceof Error ? error.message : fallback
  if (message.includes('DESKTOP_BACKEND_RESTART_FAILED')) {
    return new Error('Desktop backend restart failed after configuration save. Check backend logs, fix runtime errors, and retry.')
  }
  if (message.includes('DESKTOP_BACKEND_STARTUP_TIMEOUT')) {
    return new Error('Desktop backend startup timed out. Verify local runtime dependencies and retry.')
  }
  return new Error(message || fallback)
}

export async function loadDesktopSetupStatus(): Promise<DesktopSetupStatus> {
  if (isDesktopApp() && window.minisocDesktop?.getSetupStatus) {
    try {
      return await window.minisocDesktop.getSetupStatus()
    } catch (error) {
      throw normalizeDesktopRuntimeError(error, 'Unable to load desktop setup status.')
    }
  }

  return {
    available: false,
    first_run: false,
    setup_completed: true,
    secrets_protected: false,
    insecure_storage_allowed: false,
    seeded_admin_email: 'admin@minisoc.local',
    config_path: null,
  }
}

export async function loadDesktopConfig(): Promise<DesktopConfig> {
  if (isDesktopApp() && window.minisocDesktop?.getDesktopConfig) {
    try {
      return await window.minisocDesktop.getDesktopConfig()
    } catch (error) {
      throw normalizeDesktopRuntimeError(error, 'Unable to load desktop configuration.')
    }
  }

  const response = await api.get<DesktopConfig>('/admin/desktop-config')
  return response.data
}

export async function saveDesktopConfig(payload: DesktopConfigInput): Promise<DesktopConfig> {
  if (isDesktopApp() && window.minisocDesktop?.saveDesktopConfig) {
    try {
      return await window.minisocDesktop.saveDesktopConfig(payload)
    } catch (error) {
      throw normalizeDesktopRuntimeError(error, 'Unable to save desktop configuration.')
    }
  }

  const response = await api.put<DesktopConfig>('/admin/desktop-config', payload)
  return response.data
}

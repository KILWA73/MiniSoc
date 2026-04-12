import { api } from '../services/api'
import type { DesktopConfig, DesktopConfigInput, DesktopSetupStatus } from '../types/api'
import { isDesktopApp } from './runtime'

export async function loadDesktopSetupStatus(): Promise<DesktopSetupStatus> {
  if (isDesktopApp() && window.minisocDesktop?.getSetupStatus) {
    return window.minisocDesktop.getSetupStatus()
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
    return window.minisocDesktop.getDesktopConfig()
  }

  const response = await api.get<DesktopConfig>('/admin/desktop-config')
  return response.data
}

export async function saveDesktopConfig(payload: DesktopConfigInput): Promise<DesktopConfig> {
  if (isDesktopApp() && window.minisocDesktop?.saveDesktopConfig) {
    return window.minisocDesktop.saveDesktopConfig(payload)
  }

  const response = await api.put<DesktopConfig>('/admin/desktop-config', payload)
  return response.data
}

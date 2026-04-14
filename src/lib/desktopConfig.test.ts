import { describe, expect, it, vi, beforeEach } from 'vitest'

import { loadDesktopSetupStatus, saveDesktopConfig } from './desktopConfig'

vi.mock('./runtime', () => ({
  isDesktopApp: vi.fn(() => true),
  getApiBaseUrl: vi.fn(() => 'http://127.0.0.1:8000/api'),
}))

describe('desktopConfig runtime error contracts', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(window as any).minisocDesktop = {
      getSetupStatus: vi.fn(),
      saveDesktopConfig: vi.fn(),
    }
  })

  it('normalizes startup timeout setup-status failures', async () => {
    ;(window as any).minisocDesktop.getSetupStatus.mockRejectedValue(
      new Error('IPC failure: DESKTOP_BACKEND_STARTUP_TIMEOUT')
    )

    await expect(loadDesktopSetupStatus()).rejects.toThrow(/startup timed out/i)
  })

  it('normalizes restart failures for save-config', async () => {
    ;(window as any).minisocDesktop.saveDesktopConfig.mockRejectedValue(
      new Error('IPC failure: DESKTOP_BACKEND_RESTART_FAILED')
    )

    await expect(
      saveDesktopConfig({
        default_ai_model: 'groq',
        open_search_host: 'localhost',
        open_search_port: 9200,
        open_search_use_ssl: false,
        open_search_verify_certs: false,
        open_search_ssl_assert_hostname: false,
        open_search_ssl_show_warn: false,
        open_search_timeout_seconds: 2,
        wazuh_manager_url: 'http://localhost:55000',
        wazuh_api_username: '',
        wazuh_api_verify_ssl: true,
        wazuh_api_timeout_seconds: 5,
        ollama_base_url: 'http://localhost:11434',
      })
    ).rejects.toThrow(/restart failed/i)
  })
})

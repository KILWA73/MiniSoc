export {}

import type { DesktopConfig, DesktopConfigInput, DesktopSetupStatus } from './api'

declare global {
  interface Window {
    minisocDesktop?: {
      isDesktop: boolean
      apiBaseUrl: string
      getSetupStatus: () => Promise<DesktopSetupStatus>
      getDesktopConfig: () => Promise<DesktopConfig>
      saveDesktopConfig: (payload: DesktopConfigInput) => Promise<DesktopConfig>
      restartBackend: () => Promise<{ apiBaseUrl: string }>
    }
  }
}

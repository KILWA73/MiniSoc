import { redirectToLoginRoute } from '../lib/runtime'
import { useAuthStore } from '../store/useAuthStore'

export function clearAuthSession(options: { redirect?: boolean } = {}) {
  useAuthStore.getState().logout()
  if (options.redirect ?? true) {
    redirectToLoginRoute()
  }
}

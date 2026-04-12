import { api } from './api'
import { redirectToLoginRoute } from '../lib/runtime'
import { useAuthStore } from '../store/useAuthStore'

export async function logoutWithRevoke(options: { redirect?: boolean } = {}) {
  try {
    await api.post('/auth/logout')
  } catch {
    // Logout must always clear the local session, even if the backend is offline.
  } finally {
    useAuthStore.getState().logout()
    if (options.redirect ?? true) {
      redirectToLoginRoute()
    }
  }
}

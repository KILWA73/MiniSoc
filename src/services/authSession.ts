import { api } from './api'
import { clearAuthSession } from './authState'

export async function logoutWithRevoke(options: { redirect?: boolean } = {}) {
  try {
    await api.post('/auth/logout')
  } catch {
    // Logout must always clear the local session, even if the backend is offline.
  } finally {
    clearAuthSession({ redirect: options.redirect ?? true })
  }
}

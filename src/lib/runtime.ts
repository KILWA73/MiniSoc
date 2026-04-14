export function isDesktopApp() {
  return Boolean(window.minisocDesktop?.isDesktop)
}

export function getApiBaseUrl() {
  return window.minisocDesktop?.apiBaseUrl || import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
}

export function buildWebSocketUrl() {
  const wsBase = getApiBaseUrl().replace(/^http/, 'ws')
  return `${wsBase}/ws/stream`
}

export function redirectToLoginRoute() {
  if (isDesktopApp()) {
    window.location.hash = '#/login'
    return
  }

  window.location.assign('/login')
}

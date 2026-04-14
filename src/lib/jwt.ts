function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
  return atob(padded)
}

export function getAccessTokenExpiry(token: string): number | null {
  try {
    const [, payload] = token.split('.')
    if (!payload) {
      return null
    }

    const parsed = JSON.parse(decodeBase64Url(payload)) as { exp?: number }
    return typeof parsed.exp === 'number' ? parsed.exp : null
  } catch {
    return null
  }
}

export function isAccessTokenExpired(token: string, skewSeconds = 30): boolean {
  const expiry = getAccessTokenExpiry(token)
  if (!expiry) {
    return true
  }

  return Date.now() >= (expiry - skewSeconds) * 1000
}

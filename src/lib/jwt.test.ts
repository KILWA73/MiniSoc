import { describe, expect, it } from 'vitest'

import { getAccessTokenExpiry, isAccessTokenExpired } from './jwt'

function buildToken(exp: number) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = btoa(JSON.stringify({ sub: 'user-1', exp }))
  return `${header}.${payload}.signature`
}

describe('jwt helpers', () => {
  it('reads expiry from a JWT payload', () => {
    const exp = Math.floor(Date.now() / 1000) + 600

    expect(getAccessTokenExpiry(buildToken(exp))).toBe(exp)
  })

  it('treats expired or malformed tokens as expired', () => {
    const expired = Math.floor(Date.now() / 1000) - 60

    expect(isAccessTokenExpired(buildToken(expired), 0)).toBe(true)
    expect(isAccessTokenExpired('not-a-token')).toBe(true)
  })
})

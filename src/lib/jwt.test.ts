import { describe, expect, it } from 'vitest'
import { isJwtExpired } from './jwt'

const b64url = (value: object) =>
  btoa(JSON.stringify(value))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
const token = (payload: object) =>
  `${b64url({ alg: 'HS256' })}.${b64url(payload)}.sig`

describe('isJwtExpired', () => {
  const now = Date.UTC(2026, 0, 1)

  it('is true once exp has passed', () => {
    expect(isJwtExpired(token({ exp: now / 1000 - 1 }), now)).toBe(true)
  })

  it('is false before exp', () => {
    expect(isJwtExpired(token({ exp: now / 1000 + 60 }), now)).toBe(false)
  })

  it('leaves tokens without a readable exp to the API', () => {
    expect(isJwtExpired(token({ sub: 1 }), now)).toBe(false)
    expect(isJwtExpired('not-a-jwt', now)).toBe(false)
  })
})

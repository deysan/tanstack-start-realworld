function decodeBase64Url(input: string): string {
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/')
  return atob(
    base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '='),
  )
}

/**
 * Reads the JWT `exp` claim without verifying the signature (the API does
 * that), so an expired session shows as signed out instead of failing later.
 * Tokens without a readable `exp` count as not expired.
 */
export function isJwtExpired(token: string, now = Date.now()): boolean {
  try {
    const payload: unknown = JSON.parse(
      decodeBase64Url(token.split('.')[1] ?? ''),
    )
    const exp = (payload as { exp?: unknown } | null)?.exp
    return typeof exp === 'number' && exp * 1000 <= now
  } catch {
    return false
  }
}

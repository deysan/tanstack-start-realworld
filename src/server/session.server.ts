import '@tanstack/react-start/server-only'
import {
  deleteCookie,
  getCookie,
  setCookie,
} from '@tanstack/react-start/server'
import type { AuthUser } from '#/api/types'
import { isJwtExpired } from '#/lib/jwt'

/** What the browser's pages may know about the signed-in user (never the token). */
export interface SessionUser {
  username: string
  email: string
  image: string | null
}

interface Session extends SessionUser {
  token: string
}

const MAX_AGE = 60 * 60 * 24 * 30 // 30 days

function cookieConfig() {
  // `__Host-` needs Secure, which plain-http dev can't always use (Safari), so
  // dev gets a plain name. Read per call: env isn't stable at module scope.
  const secure = process.env.NODE_ENV === 'production'
  return {
    name: secure ? '__Host-conduit_session' : 'conduit_session',
    options: {
      httpOnly: true,
      secure,
      sameSite: 'lax' as const,
      path: '/',
    },
  }
}

export function saveSession(user: AuthUser): SessionUser {
  const session: Session = {
    token: user.token,
    username: user.username,
    email: user.email,
    image: user.image,
  }
  const { name, options } = cookieConfig()
  setCookie(name, Buffer.from(JSON.stringify(session)).toString('base64url'), {
    ...options,
    maxAge: MAX_AGE,
  })
  return toSessionUser(session)
}

export function clearSession(): void {
  const { name, options } = cookieConfig()
  deleteCookie(name, options)
}

function readSession(): Session | null {
  const raw = getCookie(cookieConfig().name)
  if (!raw) return null
  try {
    const value: unknown = JSON.parse(
      Buffer.from(raw, 'base64url').toString('utf8'),
    )
    if (
      typeof value === 'object' &&
      value !== null &&
      typeof (value as Session).token === 'string' &&
      typeof (value as Session).username === 'string' &&
      !isJwtExpired((value as Session).token)
    ) {
      return value as Session
    }
  } catch {
    // Malformed cookie: treat as signed out.
  }
  return null
}

export function getToken(): string | undefined {
  return readSession()?.token
}

export function getSessionUser(): SessionUser | null {
  const session = readSession()
  return session ? toSessionUser(session) : null
}

function toSessionUser({ username, email, image }: Session): SessionUser {
  return { username, email, image }
}

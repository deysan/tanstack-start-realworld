import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type { ApiErrors, AuthUser } from '#/api/types'
import { ApiError } from '#/lib/errors'
import { api } from './api.server'
import { clearSession, getSessionUser, saveSession } from './session.server'
import type { SessionUser } from './session.server'

export type { SessionUser }

/** Form results are returned, not thrown, so field errors survive serialization. */
export type AuthResult =
  { user: SessionUser; errors?: never } | { errors: ApiErrors; user?: never }

const loginSchema = z.object({
  email: z.string(),
  password: z.string(),
})

const registerSchema = loginSchema.extend({
  username: z.string(),
})

async function authenticate(path: string, user: object): Promise<AuthResult> {
  try {
    const res = await api<{ user: AuthUser }>(path, {
      method: 'POST',
      body: { user },
    })
    return { user: saveSession(res.user) }
  } catch (error) {
    if (error instanceof ApiError && error.status < 500)
      return { errors: error.errors }
    throw error
  }
}

export const login = createServerFn({ method: 'POST' })
  .validator(loginSchema)
  .handler(({ data }) => authenticate('/users/login', data))

export const register = createServerFn({ method: 'POST' })
  .validator(registerSchema)
  .handler(({ data }) => authenticate('/users', data))

export const logout = createServerFn({ method: 'POST' }).handler(() => {
  clearSession()
})

/** Reads the signed-in user from the session cookie: no API call, so it is instant even on a cold API. */
export const getCurrentUser = createServerFn({ method: 'GET' }).handler(() =>
  getSessionUser(),
)

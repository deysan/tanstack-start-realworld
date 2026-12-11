import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type { ApiErrors, AuthUser } from '#/api/types'
import { ApiError } from '#/lib/errors'
import { api } from './api.server'
import { authMiddleware } from './auth.middleware'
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

export type Settings = Pick<AuthUser, 'username' | 'email' | 'bio' | 'image'>

/** The full current user (the session cookie has no bio), without the token. */
export const getSettings = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<Settings> => {
    const { user } = await api<{ user: AuthUser }>('/user', {
      token: context.token,
    })
    return {
      username: user.username,
      email: user.email,
      bio: user.bio,
      image: user.image,
    }
  })

const settingsSchema = z.object({
  username: z.string(),
  email: z.string(),
  bio: z.string(),
  image: z.string(),
  password: z.string(),
})

export const updateSettings = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(settingsSchema)
  .handler(async ({ data, context }) => {
    const { password, ...fields } = data
    const res = await api<{ user: AuthUser }>('/user', {
      method: 'PUT',
      token: context.token,
      body: {
        user: {
          ...fields,
          // "" clears the field (the API stores null). Sent as "", not null:
          // the spec defines "" and the local API answered 500 to null.
          bio: fields.bio.trim(),
          image: fields.image.trim(),
          // Only change the password when a new one is typed.
          ...(password ? { password } : {}),
        },
      },
    })
    // The response carries a fresh token (the username is part of it).
    return saveSession(res.user)
  })

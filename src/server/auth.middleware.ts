import { createMiddleware } from '@tanstack/react-start'
import { ApiError } from '#/lib/errors'
import { clearSession, getToken } from './session.server'

/**
 * Puts the session token (if any) into the server function's context, and
 * drops the session cookie when the API says the token is no longer valid.
 */
export const authMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const token = getToken()
    try {
      return await next({ context: { token } })
    } catch (error) {
      if (token && error instanceof ApiError && error.status === 401)
        clearSession()
      throw error
    }
  },
)

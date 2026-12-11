import type { ApiErrors } from '#/api/types'

export class ApiError extends Error {
  readonly status: number
  readonly errors: ApiErrors

  constructor(status: number, errors: ApiErrors) {
    super(errorMessages(errors).join('; ') || `Request failed (${status})`)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

/**
 * Flattens `{ email: ['has already been taken'] }` into
 * `['email has already been taken']`, the way Conduit shows errors.
 */
export function errorMessages(errors: ApiErrors): string[] {
  return Object.entries(errors).flatMap(([field, messages]) =>
    messages.map((message) => (field ? `${field} ${message}` : message)),
  )
}

export function isApiErrorBody(body: unknown): body is { errors: ApiErrors } {
  if (typeof body !== 'object' || body === null || !('errors' in body)) {
    return false
  }
  const { errors } = body as { errors: unknown }
  return (
    typeof errors === 'object' &&
    errors !== null &&
    Object.values(errors).every(
      (v) => Array.isArray(v) && v.every((m) => typeof m === 'string'),
    )
  )
}

/** Errors to show for a failed request (e.g. a mutation's `error`). */
export function errorsOf(error: unknown): ApiErrors | undefined {
  if (!error) return undefined
  if (error instanceof ApiError) return error.errors
  return {
    '': [error instanceof Error ? error.message : 'Something went wrong'],
  }
}

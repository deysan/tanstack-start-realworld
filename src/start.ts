import { createSerializationAdapter } from '@tanstack/react-router'
import { createCsrfMiddleware, createStart } from '@tanstack/react-start'
import type { ApiErrors } from '#/api/types'
import { ApiError } from '#/lib/errors'

/** Keeps `status` and field `errors` when an ApiError crosses the server/client boundary. */
const apiErrorAdapter = createSerializationAdapter({
  key: 'conduit-api-error',
  test: (value: unknown): value is ApiError => value instanceof ApiError,
  toSerializable: (error) => ({ status: error.status, errors: error.errors }),
  fromSerializable: ({
    status,
    errors,
  }: {
    status: number
    errors: ApiErrors
  }) => new ApiError(status, errors),
})

export const startInstance = createStart(() => ({
  // Having a start.ts turns off Start's default CSRF check, so add it back:
  // server functions accept only same-origin requests.
  requestMiddleware: [
    createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === 'serverFn' }),
  ],
  serializationAdapters: [apiErrorAdapter],
}))

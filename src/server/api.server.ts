import '@tanstack/react-start/server-only'
import { ApiError, isApiErrorBody } from '#/lib/errors'

const DEFAULT_API_URL = 'https://nestjs-realworld-api-s48s.onrender.com/api'

// The API sleeps on Render's free plan and can take up to a minute to wake up.
const TIMEOUT_MS = 70_000

type Query = Record<string, string | number | undefined>

interface ApiRequest {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  query?: Query
  body?: unknown
  token?: string
}

function apiUrl(path: string, query?: Query): string {
  // Read env per call, not at module scope (see Start's env-variable guide).
  const base = (process.env.API_URL ?? DEFAULT_API_URL).replace(/\/$/, '')
  const url = new URL(base + path)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') {
      url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

/** Calls the NestJS RealWorld API. Server only: the JWT never reaches the browser. */
export async function api<T>(
  path: string,
  { method = 'GET', query, body, token }: ApiRequest = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Token ${token}`

  let res: Response
  try {
    res = await fetch(apiUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch (cause) {
    const timedOut =
      cause instanceof DOMException && cause.name === 'TimeoutError'
    throw new ApiError(503, {
      '': [
        timedOut
          ? 'The API took too long to respond'
          : 'The API is unreachable',
      ],
    })
  }

  if (res.status === 204) return undefined as T

  const data: unknown = await res.json().catch(() => undefined)
  if (!res.ok) {
    throw new ApiError(
      res.status,
      isApiErrorBody(data)
        ? data.errors
        : { '': [`Request failed (${res.status})`] },
    )
  }
  return data as T
}

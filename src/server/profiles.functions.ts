import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type { ProfileResponse } from '#/api/types'
import { api } from './api.server'
import { authMiddleware } from './auth.middleware'

export const setFollowing = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(z.object({ username: z.string().min(1), following: z.boolean() }))
  .handler(async ({ data, context }) => {
    const res = await api<ProfileResponse>(
      `/profiles/${encodeURIComponent(data.username)}/follow`,
      { method: data.following ? 'POST' : 'DELETE', token: context.token },
    )
    return res.profile
  })

export const getProfile = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(z.object({ username: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const res = await api<ProfileResponse>(
      `/profiles/${encodeURIComponent(data.username)}`,
      { token: context.token },
    )
    return res.profile
  })

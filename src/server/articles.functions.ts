import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type { ArticlesResponse, TagsResponse } from '#/api/types'
import { api } from './api.server'
import { authMiddleware } from './auth.middleware'

export const articlesFilterSchema = z.object({
  tag: z.string().optional(),
  author: z.string().optional(),
  favorited: z.string().optional(),
  limit: z.number().int().min(1).max(100),
  offset: z.number().int().min(0),
})

export type ArticlesFilter = z.infer<typeof articlesFilterSchema>

export const getArticles = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(articlesFilterSchema)
  .handler(({ data, context }) =>
    api<ArticlesResponse>('/articles', { query: data, token: context.token }),
  )

const feedSchema = articlesFilterSchema.pick({ limit: true, offset: true })

export const getFeed = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(feedSchema)
  .handler(({ data, context }) =>
    api<ArticlesResponse>('/articles/feed', {
      query: data,
      token: context.token,
    }),
  )

export const getTags = createServerFn({ method: 'GET' }).handler(() =>
  api<TagsResponse>('/tags'),
)

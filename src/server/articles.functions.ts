import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type { ArticlesResponse, TagsResponse } from '#/api/types'
import { api } from './api.server'

export const articlesFilterSchema = z.object({
  tag: z.string().optional(),
  author: z.string().optional(),
  favorited: z.string().optional(),
  limit: z.number().int().min(1).max(100),
  offset: z.number().int().min(0),
})

export type ArticlesFilter = z.infer<typeof articlesFilterSchema>

export const getArticles = createServerFn({ method: 'GET' })
  .validator(articlesFilterSchema)
  .handler(({ data }) => api<ArticlesResponse>('/articles', { query: data }))

export const getTags = createServerFn({ method: 'GET' }).handler(() =>
  api<TagsResponse>('/tags'),
)

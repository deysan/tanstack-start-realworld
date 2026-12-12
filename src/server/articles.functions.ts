import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type {
  ArticleResponse,
  ArticlesResponse,
  CommentResponse,
  CommentsResponse,
  TagsResponse,
} from '#/api/types'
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

const slugSchema = z.object({ slug: z.string().min(1) })
const articlePath = (slug: string) => `/articles/${encodeURIComponent(slug)}`

export const getArticle = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(slugSchema)
  .handler(async ({ data, context }) => {
    const res = await api<ArticleResponse>(articlePath(data.slug), {
      token: context.token,
    })
    return res.article
  })

export const deleteArticle = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(slugSchema)
  .handler(async ({ data, context }) => {
    await api(articlePath(data.slug), {
      method: 'DELETE',
      token: context.token,
    })
  })

export const setFavorite = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(slugSchema.extend({ favorited: z.boolean() }))
  .handler(async ({ data, context }) => {
    const res = await api<ArticleResponse>(
      `${articlePath(data.slug)}/favorite`,
      { method: data.favorited ? 'POST' : 'DELETE', token: context.token },
    )
    return res.article
  })

export const getComments = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(slugSchema)
  .handler(async ({ data, context }) => {
    const res = await api<CommentsResponse>(
      `${articlePath(data.slug)}/comments`,
      { token: context.token },
    )
    return res.comments
  })

export const addComment = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(slugSchema.extend({ body: z.string() }))
  .handler(async ({ data, context }) => {
    const res = await api<CommentResponse>(
      `${articlePath(data.slug)}/comments`,
      {
        method: 'POST',
        body: { comment: { body: data.body } },
        token: context.token,
      },
    )
    return res.comment
  })

export const deleteComment = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(slugSchema.extend({ id: z.number().int() }))
  .handler(async ({ data, context }) => {
    await api(`${articlePath(data.slug)}/comments/${data.id}`, {
      method: 'DELETE',
      token: context.token,
    })
  })

const articleInputSchema = z.object({
  title: z.string(),
  description: z.string(),
  body: z.string(),
  tagList: z.array(z.string()),
})

export type ArticleInput = z.infer<typeof articleInputSchema>

export const createArticle = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(articleInputSchema)
  .handler(async ({ data, context }) => {
    const res = await api<ArticleResponse>('/articles', {
      method: 'POST',
      body: { article: data },
      token: context.token,
    })
    return res.article
  })

export const updateArticle = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(articleInputSchema.extend({ slug: z.string().min(1) }))
  .handler(async ({ data: { slug, ...article }, context }) => {
    const res = await api<ArticleResponse>(articlePath(slug), {
      method: 'PUT',
      body: { article },
      token: context.token,
    })
    return res.article
  })

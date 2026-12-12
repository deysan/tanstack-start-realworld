import { queryOptions } from '@tanstack/react-query'
import {
  getArticle,
  getArticles,
  getComments,
  getFeed,
  getTags,
} from '#/server/articles.functions'
import type { ArticlesFilter } from '#/server/articles.functions'
import { getCurrentUser, getSettings } from '#/server/auth.functions'
import { getProfile } from '#/server/profiles.functions'

export const PAGE_SIZE = 10

export const currentUserQuery = () =>
  queryOptions({
    queryKey: ['currentUser'],
    queryFn: () => getCurrentUser(),
    // Changes only on sign in/out, which reset the cache.
    staleTime: Infinity,
  })

export const articlesQuery = (filter: ArticlesFilter) =>
  queryOptions({
    queryKey: ['articles', filter],
    queryFn: () => getArticles({ data: filter }),
  })

export const feedQuery = (page: Pick<ArticlesFilter, 'limit' | 'offset'>) =>
  queryOptions({
    queryKey: ['feed', page],
    queryFn: () => getFeed({ data: page }),
  })

export const tagsQuery = () =>
  queryOptions({
    queryKey: ['tags'],
    queryFn: () => getTags(),
    staleTime: 5 * 60_000,
  })

export const articleQuery = (slug: string) =>
  queryOptions({
    queryKey: ['article', slug],
    queryFn: () => getArticle({ data: { slug } }),
  })

export const commentsQuery = (slug: string) =>
  queryOptions({
    queryKey: ['comments', slug],
    queryFn: () => getComments({ data: { slug } }),
  })

export const profileQuery = (username: string) =>
  queryOptions({
    queryKey: ['profile', username],
    queryFn: () => getProfile({ data: { username } }),
  })

export const settingsQuery = () =>
  queryOptions({
    queryKey: ['settings'],
    queryFn: () => getSettings(),
    staleTime: 0,
  })

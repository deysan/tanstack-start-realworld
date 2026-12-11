import { queryOptions } from '@tanstack/react-query'
import { getArticles, getFeed, getTags } from '#/server/articles.functions'
import type { ArticlesFilter } from '#/server/articles.functions'
import { getCurrentUser } from '#/server/auth.functions'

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

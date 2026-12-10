import { queryOptions } from '@tanstack/react-query'
import { getArticles, getTags } from '#/server/articles.functions'
import type { ArticlesFilter } from '#/server/articles.functions'

export const PAGE_SIZE = 10

export const articlesQuery = (filter: ArticlesFilter) =>
  queryOptions({
    queryKey: ['articles', filter],
    queryFn: () => getArticles({ data: filter }),
  })

export const tagsQuery = () =>
  queryOptions({
    queryKey: ['tags'],
    queryFn: () => getTags(),
    staleTime: 5 * 60_000,
  })

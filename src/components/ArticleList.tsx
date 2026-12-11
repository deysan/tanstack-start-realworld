import { useSuspenseQuery } from '@tanstack/react-query'
import type { UseSuspenseQueryOptions } from '@tanstack/react-query'
import type { LinkProps } from '@tanstack/react-router'
import { Suspense } from 'react'
import type { ArticlesResponse } from '#/api/types'
import { pageCount } from '#/lib/format'
import { PAGE_SIZE } from '#/lib/queries'
import { ArticlePreview } from './ArticlePreview'
import { ListLoadError, QueryErrorBoundary } from './ErrorBoundary'
import { Loading } from './Loading'
import { Pagination } from './Pagination'

interface Props {
  // oxlint-disable-next-line typescript/no-explicit-any -- any query key
  query: UseSuspenseQueryOptions<ArticlesResponse, Error, ArticlesResponse, any>
  page: number
  linkFor: (page: number) => LinkProps
}

export function ArticleList({ query, page, linkFor }: Props) {
  const { data } = useSuspenseQuery(query)

  if (data.articles.length === 0) {
    return (
      <div className="article-preview empty-feed-message">
        No articles are here... yet.
      </div>
    )
  }

  return (
    <>
      {data.articles.map((article) => (
        <ArticlePreview key={article.slug} article={article} />
      ))}
      <Pagination
        page={page}
        pages={pageCount(data.articlesCount, PAGE_SIZE)}
        linkFor={linkFor}
      />
    </>
  )
}

/** The list with its own loading state and error/retry, so the page shell streams first. */
export function ArticleListSection(props: Props) {
  return (
    <QueryErrorBoundary fallback={ListLoadError}>
      <Suspense fallback={<Loading text="Loading articles..." />}>
        <ArticleList {...props} />
      </Suspense>
    </QueryErrorBoundary>
  )
}

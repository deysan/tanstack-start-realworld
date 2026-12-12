import { useSuspenseQuery } from '@tanstack/react-query'
import type { UseSuspenseQueryOptions } from '@tanstack/react-query'
import type { LinkProps } from '@tanstack/react-router'
import { Suspense } from 'react'
import type { ReactNode } from 'react'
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
  /** Shown instead of the default text when there are no articles. */
  empty?: ReactNode
}

export function ArticleList({ query, page, linkFor, empty }: Props) {
  const { data } = useSuspenseQuery(query)

  if (data.articles.length === 0) {
    return (
      <div className="article-preview empty-feed-message">
        {empty ?? 'No articles are here... yet.'}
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
  // A new list (other tab, tag or page) mounts fresh: the loading text replaces
  // the old list, instead of Suspense keeping it hidden in the page, and an
  // error from the previous list is cleared.
  return (
    <QueryErrorBoundary
      key={JSON.stringify(props.query.queryKey)}
      fallback={ListLoadError}
    >
      <Suspense fallback={<Loading text="Loading articles..." />}>
        <ArticleList {...props} />
      </Suspense>
    </QueryErrorBoundary>
  )
}

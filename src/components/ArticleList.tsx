import { useSuspenseQuery } from '@tanstack/react-query'
import type { LinkProps } from '@tanstack/react-router'
import { pageCount } from '#/lib/format'
import { articlesQuery, PAGE_SIZE } from '#/lib/queries'
import type { ArticlesFilter } from '#/server/articles.functions'
import { ArticlePreview } from './ArticlePreview'
import { Pagination } from './Pagination'

interface Props {
  filter: ArticlesFilter
  page: number
  linkFor: (page: number) => LinkProps
}

export function ArticleList({ filter, page, linkFor }: Props) {
  const { data } = useSuspenseQuery(articlesQuery(filter))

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

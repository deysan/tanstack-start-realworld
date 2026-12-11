import { createFileRoute } from '@tanstack/react-router'
import { ArticleListSection } from '#/components/ArticleList'
import { articlesQuery } from '#/lib/queries'
import { pageOffset, pageSearchSchema } from '#/lib/search'

export const Route = createFileRoute('/profile/$username/')({
  validateSearch: pageSearchSchema,
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ context, params, deps }) => {
    void context.queryClient.prefetchQuery(
      articlesQuery({ author: params.username, ...pageOffset(deps.page) }),
    )
  },
  component: MyArticles,
})

function MyArticles() {
  const { username } = Route.useParams()
  const { page = 1 } = Route.useSearch()
  return (
    <ArticleListSection
      query={articlesQuery({ author: username, ...pageOffset(page) })}
      page={page}
      linkFor={(n) => ({
        to: '/profile/$username',
        params: { username },
        search: n > 1 ? { page: n } : {},
      })}
    />
  )
}

import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { ArticleEditor } from '#/components/ArticleEditor'
import { ApiError } from '#/lib/errors'
import { articleQuery } from '#/lib/queries'

export const Route = createFileRoute('/_authed/editor/$slug')({
  loader: async ({ context: { queryClient, user }, params: { slug } }) => {
    let author: string
    try {
      author = (await queryClient.ensureQueryData(articleQuery(slug))).author
        .username
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound()
      throw error
    }
    // Only the author may edit; everyone else just sees the article.
    if (author !== user?.username)
      throw redirect({ to: '/article/$slug', params: { slug } })
  },
  head: () => ({ meta: [{ title: 'Edit Article — Conduit' }] }),
  component: EditArticle,
})

function EditArticle() {
  const { slug } = Route.useParams()
  const { data: article } = useSuspenseQuery(articleQuery(slug))
  // key: a fresh form when moving between articles
  return <ArticleEditor key={article.slug} article={article} />
}

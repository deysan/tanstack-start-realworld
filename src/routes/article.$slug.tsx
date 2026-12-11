import { createFileRoute, notFound } from '@tanstack/react-router'
import { Suspense } from 'react'
import Markdown from 'react-markdown'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ArticleMeta } from '#/components/ArticleMeta'
import { Comments } from '#/components/Comments'
import { QueryErrorBoundary } from '#/components/ErrorBoundary'
import { Loading } from '#/components/Loading'
import { ApiError } from '#/lib/errors'
import { articleQuery, commentsQuery } from '#/lib/queries'

export const Route = createFileRoute('/article/$slug')({
  loader: async ({ context: { queryClient }, params: { slug } }) => {
    void queryClient.prefetchQuery(commentsQuery(slug))
    // Awaited (unlike lists): the title and a real 404 need the article.
    try {
      const article = await queryClient.ensureQueryData(articleQuery(slug))
      return { title: article.title }
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound()
      throw error
    }
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.title} — Conduit` }] : [],
  }),
  component: ArticlePage,
})

function ArticlePage() {
  const { slug } = Route.useParams()
  const { data: article } = useSuspenseQuery(articleQuery(slug))

  return (
    <div className="article-page">
      <div className="banner">
        <div className="container">
          <h1>{article.title}</h1>
          <ArticleMeta article={article} />
        </div>
      </div>

      <div className="container page">
        <div className="row article-content">
          <div className="col-md-12">
            {/* No raw HTML (react-markdown escapes it) and unsafe URLs are dropped. */}
            <Markdown>{article.body}</Markdown>
            <ul className="tag-list">
              {article.tagList.map((tag) => (
                <li key={tag} className="tag-default tag-pill tag-outline">
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <hr />

        <div className="article-actions">
          <ArticleMeta article={article} />
        </div>

        <div className="row">
          <div className="col-xs-12 col-md-8 offset-md-2">
            <QueryErrorBoundary fallback={CommentsError}>
              <Suspense fallback={<Loading text="Loading comments..." />}>
                <Comments slug={slug} />
              </Suspense>
            </QueryErrorBoundary>
          </div>
        </div>
      </div>
    </div>
  )
}

function CommentsError({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <>
      <ul className="error-messages">
        <li>{error.message || 'Could not load comments'}</li>
      </ul>
      <button
        type="button"
        className="btn btn-sm btn-outline-secondary"
        onClick={retry}
      >
        Try again
      </button>
    </>
  )
}

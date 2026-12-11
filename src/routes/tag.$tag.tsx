import { createFileRoute } from '@tanstack/react-router'
import { HomePage } from '#/components/HomePage'
import { articlesQuery, tagsQuery } from '#/lib/queries'
import { pageOffset, pageSearchSchema } from '#/lib/search'

export const Route = createFileRoute('/tag/$tag')({
  validateSearch: pageSearchSchema,
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ context, params, deps }) => {
    void context.queryClient.prefetchQuery(
      articlesQuery({ tag: params.tag, ...pageOffset(deps.page) }),
    )
    void context.queryClient.prefetchQuery(tagsQuery())
  },
  head: ({ params }) => ({ meta: [{ title: `#${params.tag} — Conduit` }] }),
  component: TagFeed,
})

function TagFeed() {
  const { tag } = Route.useParams()
  const { page = 1 } = Route.useSearch()
  return (
    <HomePage
      tab={{ kind: 'tag', tag }}
      query={articlesQuery({ tag, ...pageOffset(page) })}
      page={page}
      linkFor={(n) => ({
        to: '/tag/$tag',
        params: { tag },
        search: n > 1 ? { page: n } : {},
      })}
    />
  )
}

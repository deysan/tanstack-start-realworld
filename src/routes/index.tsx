import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { HomePage } from '#/components/HomePage'
import { articlesQuery, feedQuery, tagsQuery } from '#/lib/queries'
import { pageOffset, pageSearchSchema } from '#/lib/search'

const searchSchema = pageSearchSchema.extend({
  feed: z.literal('following').optional().catch(undefined),
})

export const Route = createFileRoute('/')({
  validateSearch: searchSchema,
  beforeLoad: ({ context, search }) => {
    if (search.feed === 'following' && !context.user)
      throw redirect({ to: '/login' })
  },
  loaderDeps: ({ search }) => ({ page: search.page, feed: search.feed }),
  loader: ({ context, deps }) => {
    const page = pageOffset(deps.page)
    // Not awaited: the page shell streams right away and the lists fill in
    // when the API answers (it can take a while to wake up on Render).
    void context.queryClient.prefetchQuery(
      deps.feed ? feedQuery(page) : articlesQuery(page),
    )
    void context.queryClient.prefetchQuery(tagsQuery())
  },
  component: Home,
})

function Home() {
  const { page = 1, feed } = Route.useSearch()
  const offset = pageOffset(page)
  return (
    <HomePage
      tab={{ kind: feed ? 'feed' : 'global' }}
      query={feed ? feedQuery(offset) : articlesQuery(offset)}
      page={page}
      linkFor={(n) => ({
        to: '/',
        search: { feed, page: n > 1 ? n : undefined },
      })}
    />
  )
}

import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { HomePage } from '#/components/HomePage'
import { articlesQuery, tagsQuery } from '#/lib/queries'
import { pageOffset, pageSearchSchema } from '#/lib/search'

const searchSchema = pageSearchSchema.extend({
  feed: z.literal('following').optional().catch(undefined),
})

export const Route = createFileRoute('/')({
  validateSearch: searchSchema,
  beforeLoad: ({ search }) => {
    // "Your Feed" needs a signed-in user; auth comes in the next step.
    if (search.feed === 'following') throw redirect({ to: '/login' })
  },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ context, deps }) => {
    // Not awaited: the page shell streams right away and the lists fill in
    // when the API answers (it can take a while to wake up on Render).
    void context.queryClient.prefetchQuery(articlesQuery(pageOffset(deps.page)))
    void context.queryClient.prefetchQuery(tagsQuery())
  },
  component: Home,
})

function Home() {
  const { page = 1 } = Route.useSearch()
  return (
    <HomePage
      page={page}
      filter={pageOffset(page)}
      linkFor={(n) => ({ to: '/', search: n > 1 ? { page: n } : {} })}
    />
  )
}

import { createFileRoute } from '@tanstack/react-router'
import { ArticleEditor } from '#/components/ArticleEditor'

export const Route = createFileRoute('/_authed/editor/')({
  head: () => ({ meta: [{ title: 'New Article — Conduit' }] }),
  component: () => <ArticleEditor />,
})

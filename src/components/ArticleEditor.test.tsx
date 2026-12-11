import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createArticle } from '#/server/articles.functions'
import { ArticleEditor, addTag } from './ArticleEditor'

vi.mock('#/server/articles.functions', () => ({
  createArticle: vi.fn<(arg: unknown) => Promise<unknown>>(),
  updateArticle: vi.fn<(arg: unknown) => Promise<unknown>>(),
}))
vi.mock(import('@tanstack/react-start'), async (importOriginal) => ({
  ...(await importOriginal()),
  useServerFn: ((fn: unknown) => fn) as never,
}))

function renderEditor() {
  const rootRoute = createRootRoute({ component: () => <ArticleEditor /> })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ['/editor'] }),
  })
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('addTag', () => {
  it('trims and skips blank or repeated tags', () => {
    expect(addTag(['a'], ' b ')).toEqual(['a', 'b'])
    expect(addTag(['a'], 'a')).toEqual(['a'])
    expect(addTag(['a'], '  ')).toEqual(['a'])
  })
})

describe('ArticleEditor', () => {
  it('adds tags with Enter, removes them, and publishes', async () => {
    vi.mocked(createArticle).mockReturnValue(new Promise(() => {}))
    renderEditor()
    await screen.findByLabelText('Article Title')
    type('Article Title', 'Dragons')
    type("What's this article about?", 'How to train them')
    type('Write your article (in markdown)', 'You have to believe')

    const tags = screen.getByLabelText('Enter tags')
    for (const tag of ['dragons', 'training', 'oops']) {
      fireEvent.change(tags, { target: { value: tag } })
      fireEvent.keyDown(tags, { key: 'Enter' })
    }
    expect(createArticle).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Remove tag oops' }))
    // Typed but not added with Enter: still published.
    fireEvent.change(tags, { target: { value: 'pending' } })

    fireEvent.click(screen.getByRole('button', { name: 'Publish Article' }))
    await waitFor(() =>
      expect(createArticle).toHaveBeenCalledWith({
        data: {
          title: 'Dragons',
          description: 'How to train them',
          body: 'You have to believe',
          tagList: ['dragons', 'training', 'pending'],
        },
      }),
    )
  })
})

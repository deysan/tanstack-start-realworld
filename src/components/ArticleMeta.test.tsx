import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Article } from '#/api/types'
import { setFavorite } from '#/server/articles.functions'
import { ArticleMeta } from './ArticleMeta'

const session = vi.hoisted(() => ({
  user: null as { username: string; image: string | null } | null,
}))

// Server functions need the Start runtime; the buttons' markup doesn't.
vi.mock('#/server/articles.functions', () => ({
  deleteArticle: vi.fn<() => Promise<void>>(),
  setFavorite: vi.fn<(arg: unknown) => Promise<unknown>>(),
}))
vi.mock('#/server/profiles.functions', () => ({
  setFollowing: vi.fn<() => Promise<unknown>>(),
}))
vi.mock('#/lib/auth', () => ({ useCurrentUser: () => session.user }))
vi.mock(import('@tanstack/react-start'), async (importOriginal) => ({
  ...(await importOriginal()),
  useServerFn: ((fn: unknown) => fn) as never,
}))

const article: Article = {
  slug: 'how-to-train-your-dragon',
  title: 'How to train your dragon',
  description: 'Ever wonder how?',
  body: 'You have to believe',
  tagList: [],
  createdAt: '2024-01-20T10:00:00.000Z',
  updatedAt: '2024-01-20T10:00:00.000Z',
  favorited: false,
  favoritesCount: 3,
  author: { username: 'jake', bio: null, image: null, following: false },
}

function renderMeta(value: Article) {
  const rootRoute = createRootRoute({
    component: () => <ArticleMeta article={value} />,
  })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ['/article/dragons'] }),
  })
  return Object.assign(renderInto(router), { router })
}

function renderInto(router: Parameters<typeof RouterProvider>[0]['router']) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('ArticleMeta', () => {
  beforeEach(() => {
    session.user = { username: 'reader', image: null }
  })

  it('offers follow and favorite to other readers', async () => {
    const { container } = renderMeta(article)
    expect(
      await screen.findByRole('button', { name: /Follow jake/ }),
    ).toHaveClass('btn-outline-secondary')
    expect(
      screen.getByRole('button', { name: /Favorite Article \(3\)/ }),
    ).toHaveClass('btn-outline-primary')
    expect(screen.queryByText(/Delete Article/)).not.toBeInTheDocument()
    expect(container.querySelector('.article-meta img')).toHaveAttribute(
      'src',
      '/default-avatar.svg',
    )
  })

  it('shows the current follow and favorite state', async () => {
    renderMeta({
      ...article,
      favorited: true,
      author: { ...article.author, following: true },
    })
    expect(
      await screen.findByRole('button', { name: /Unfollow jake/ }),
    ).toHaveClass('btn-secondary')
    expect(
      screen.getByRole('button', { name: /Unfavorite Article/ }),
    ).toHaveClass('btn-primary')
  })

  it('offers edit and delete to the author', async () => {
    session.user = { username: 'jake', image: null }
    renderMeta(article)
    expect(
      await screen.findByRole('link', { name: /Edit Article/ }),
    ).toHaveAttribute('href', '/editor/how-to-train-your-dragon')
    expect(
      screen.getByRole('button', { name: /Delete Article/ }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Favorite/)).not.toBeInTheDocument()
  })

  it('toggles the favorite through the server function', async () => {
    vi.mocked(setFavorite).mockResolvedValue({ ...article, favorited: true })
    renderMeta(article)
    fireEvent.click(
      await screen.findByRole('button', { name: /Favorite Article/ }),
    )
    await waitFor(() =>
      expect(setFavorite).toHaveBeenCalledWith({
        data: { slug: article.slug, favorited: true },
      }),
    )
  })

  it('sends signed-out readers to sign in and back', async () => {
    session.user = null
    vi.mocked(setFavorite).mockClear()
    const { router } = renderMeta(article)
    fireEvent.click(
      await screen.findByRole('button', { name: /Favorite Article/ }),
    )
    await waitFor(() =>
      expect(router.state.location.href).toBe(
        '/login?redirect=%2Farticle%2Fdragons',
      ),
    )
    expect(setFavorite).not.toHaveBeenCalled()
  })
})

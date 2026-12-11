import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ArticleListItem } from '#/api/types'
import { ArticlePreview } from './ArticlePreview'

const toggle = vi.hoisted(() => vi.fn<() => void>())

// The favorite logic (server call, cache sync, sign-in guard) lives in the hook.
vi.mock('#/lib/social', () => ({
  useFavorite: () => ({ toggle, isPending: false, error: null }),
}))

const article: ArticleListItem = {
  slug: 'how-to-train-your-dragon',
  title: 'How to train your dragon',
  description: 'Ever wonder how?',
  tagList: ['dragons', 'training'],
  createdAt: '2024-01-20T10:00:00.000Z',
  updatedAt: '2024-01-20T10:00:00.000Z',
  favorited: false,
  favoritesCount: 3,
  author: { username: 'jake', bio: null, image: null, following: false },
}

function renderWithRouter(ui: React.ReactNode) {
  const rootRoute = createRootRoute({ component: () => ui })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  return render(<RouterProvider router={router} />)
}

describe('ArticlePreview', () => {
  it('renders the article card per the Conduit template', async () => {
    renderWithRouter(<ArticlePreview article={article} />)

    expect(
      await screen.findByRole('heading', { name: article.title }),
    ).toBeInTheDocument()
    expect(screen.getByText('January 20, 2024')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'jake' })).toHaveAttribute(
      'src',
      expect.stringContaining('default-avatar.svg'),
    )
    expect(
      screen.getByRole('button', { name: 'Favorite article' }),
    ).toHaveClass('btn-outline-primary')
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(
      ['dragons', 'training'],
    )
  })

  it('toggles the favorite from the list', async () => {
    renderWithRouter(
      <ArticlePreview article={{ ...article, favorited: true }} />,
    )
    const button = await screen.findByRole('button', {
      name: 'Unfavorite article',
    })
    expect(button).toHaveClass('btn-primary')
    fireEvent.click(button)
    expect(toggle).toHaveBeenCalledOnce()
  })
})

import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Pagination } from './Pagination'

describe('Pagination', () => {
  it('marks only the current page as active', async () => {
    const rootRoute = createRootRoute({
      component: () => (
        <Pagination
          page={2}
          pages={3}
          linkFor={(n) => ({ to: '/', search: n > 1 ? { page: n } : {} })}
        />
      ),
    })
    const router = createRouter({
      routeTree: rootRoute,
      history: createMemoryHistory({ initialEntries: ['/?page=2'] }),
    })
    render(<RouterProvider router={router} />)

    const first = await screen.findByRole('link', { name: '1' })
    const current = screen.getByRole('link', { name: '2' })
    // `/` would match `/?page=2` too; only the real current page is active.
    expect(first).not.toHaveClass('active')
    expect(first.parentElement).not.toHaveClass('active')
    expect(current).toHaveAttribute('aria-current', 'page')
    expect(current.parentElement).toHaveClass('active')
  })
})

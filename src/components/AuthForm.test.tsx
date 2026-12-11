import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AuthForm } from './AuthForm'

// Server functions need the Start runtime; the form's markup doesn't.
vi.mock('#/server/auth.functions', () => ({
  login: vi.fn<() => Promise<unknown>>(),
  register: vi.fn<() => Promise<unknown>>(),
}))
vi.mock('#/lib/auth', () => ({
  useSetSession: () => vi.fn<() => Promise<void>>(),
}))
vi.mock(import('@tanstack/react-start'), async (importOriginal) => ({
  ...(await importOriginal()),
  useServerFn: ((fn: unknown) => fn) as never,
}))

function renderForm(mode: 'login' | 'register') {
  const rootRoute = createRootRoute({
    component: () => <AuthForm mode={mode} />,
  })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('AuthForm', () => {
  it('renders the sign-in form with the inputs the e2e contract expects', async () => {
    const { container } = renderForm('login')
    expect(
      await screen.findByRole('heading', { name: 'Sign in' }),
    ).toBeInTheDocument()
    expect(container.querySelector('input[name="email"]')).toBeInTheDocument()
    expect(
      container.querySelector('input[name="password"]'),
    ).toBeInTheDocument()
    expect(
      container.querySelector('input[name="username"]'),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Need an account?' }),
    ).toBeInTheDocument()
  })

  it('adds the username field when signing up', async () => {
    const { container } = renderForm('register')
    expect(
      await screen.findByRole('heading', { name: 'Sign up' }),
    ).toBeInTheDocument()
    expect(
      container.querySelector('input[name="username"]'),
    ).toBeInTheDocument()
  })
})

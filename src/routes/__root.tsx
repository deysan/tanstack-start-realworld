import type { QueryClient } from '@tanstack/react-query'
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Footer } from '#/components/Footer'
import { Header } from '#/components/Header'
import { currentUserQuery } from '#/lib/queries'

import appCss from '../styles.css?url'

export interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  // Signed-in user from the session cookie, cached; guards read `context.user`.
  beforeLoad: async ({ context }) => ({
    user: await context.queryClient.ensureQueryData(currentUserQuery()),
  }),
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Conduit' },
      {
        name: 'description',
        content: 'Conduit, the RealWorld demo app, built with TanStack Start.',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: 'https://cdnjs.cloudflare.com/ajax/libs/ionicons/2.0.1/css/ionicons.min.css',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css?family=Source+Sans+Pro:300,400,600,700|Lora:400,700',
      },
      { rel: 'stylesheet', href: '/styles.css' },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/default-avatar.svg', type: 'image/svg+xml' },
    ],
  }),
  shellComponent: RootDocument,
  component: Layout,
  notFoundComponent: NotFound,
  errorComponent: RootError,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function Layout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  )
}

function NotFound() {
  return (
    <div className="container page">
      <h1>Page not found</h1>
      <p>
        <Link to="/">Back to the home page</Link>
      </p>
    </div>
  )
}

function RootError({ error, reset }: ErrorComponentProps) {
  return (
    <div className="container page">
      <h1>Something went wrong</h1>
      <ul className="error-messages">
        <li>{error instanceof Error ? error.message : String(error)}</li>
      </ul>
      <button
        type="button"
        className="btn btn-outline-secondary"
        onClick={reset}
      >
        Try again
      </button>
    </div>
  )
}

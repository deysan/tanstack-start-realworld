import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import { Loading } from './components/Loading'
import { ApiError } from './lib/errors'
import { currentUserQuery } from './lib/queries'
import { routeTree } from './routeTree.gen'
import { logout } from './server/auth.functions'

export function getRouter() {
  // A 401 means the session token is no longer valid: sign out in the
  // browser. (During streamed SSR the response headers are already sent, so
  // the server can't drop the cookie itself.)
  const onError = (error: Error) => {
    if (typeof window === 'undefined') return
    if (!(error instanceof ApiError) || error.status !== 401) return
    if (!queryClient.getQueryData(currentUserQuery().queryKey)) return
    void logout().then(async () => {
      queryClient.setQueryData(currentUserQuery().queryKey, null)
      await router.invalidate()
    })
  }

  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Client errors (401/403/404/422) won't change on retry.
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status < 500) &&
          failureCount < 2,
      },
    },
  })

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    defaultPendingComponent: () => (
      <div className="container page">
        <Loading />
      </div>
    ),
  })

  setupRouterSsrQueryIntegration({ router, queryClient })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}

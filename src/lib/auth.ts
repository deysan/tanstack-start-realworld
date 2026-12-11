import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { useCallback } from 'react'
import type { SessionUser } from '#/server/auth.functions'
import { currentUserQuery } from './queries'

/** The signed-in user (from the session cookie), or null. */
export function useCurrentUser() {
  return useSuspenseQuery(currentUserQuery()).data
}

/**
 * Call after sign in/out with the new user (or null): updates every component
 * showing the user, resets the other cached queries (lists carry per-user
 * `favorited`/`following`) and re-runs route guards and loaders.
 */
export function useSetSession() {
  const queryClient = useQueryClient()
  const router = useRouter()
  return useCallback(
    async (user: SessionUser | null) => {
      const userKey = currentUserQuery().queryKey
      queryClient.setQueryData(userKey, user)
      // reset (not remove) so mounted lists refetch instead of keeping stale data
      await Promise.all([
        queryClient.resetQueries({
          predicate: (query) => query.queryKey[0] !== userKey[0],
        }),
        router.invalidate(),
      ])
    },
    [queryClient, router],
  )
}

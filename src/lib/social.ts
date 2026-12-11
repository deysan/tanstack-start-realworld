import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import type {
  Article,
  ArticleListItem,
  ArticlesResponse,
  Profile,
} from '#/api/types'
import { setFavorite } from '#/server/articles.functions'
import { setFollowing } from '#/server/profiles.functions'
import { useCurrentUser } from './auth'

const isList = (key: unknown) => key === 'articles' || key === 'feed'

function updateLists(
  queryClient: QueryClient,
  update: (article: ArticleListItem) => ArticleListItem,
) {
  queryClient.setQueriesData<ArticlesResponse>(
    { predicate: ({ queryKey: [key] }) => isList(key) },
    (old) => old && { ...old, articles: old.articles.map(update) },
  )
}

/** Puts a new favorite state into every cached copy of the article. */
export function syncFavorite(queryClient: QueryClient, article: Article) {
  const { slug, favorited, favoritesCount } = article
  const update = <T extends ArticleListItem>(a: T): T =>
    a.slug === slug ? { ...a, favorited, favoritesCount } : a
  updateLists(queryClient, update)
  queryClient.setQueryData<Article>(['article', slug], (old) =>
    old ? update(old) : old,
  )
  // Lists filtered by `favorited` may now be wrong: refetch them when next shown.
  void queryClient.invalidateQueries({
    predicate: ({ queryKey: [key] }) => isList(key),
    refetchType: 'none',
  })
}

/** Puts a new follow state into the profile and every article by that author. */
export function syncFollow(queryClient: QueryClient, profile: Profile) {
  const update = <T extends ArticleListItem>(a: T): T =>
    a.author.username === profile.username ? { ...a, author: profile } : a
  queryClient.setQueryData(['profile', profile.username], profile)
  updateLists(queryClient, update)
  queryClient.setQueriesData<Article>({ queryKey: ['article'] }, (old) =>
    old ? update(old) : old,
  )
  // Your Feed now has different articles.
  void queryClient.invalidateQueries({ queryKey: ['feed'] })
}

/** Runs the action when signed in; otherwise goes to sign in and back here. */
function useSignedInAction() {
  const user = useCurrentUser()
  const navigate = useNavigate()
  const href = useRouterState({ select: (s) => s.location.href })
  return (action: () => void) =>
    user
      ? action()
      : void navigate({ to: '/login', search: { redirect: href } })
}

export function useFavorite(article: { slug: string; favorited: boolean }) {
  const queryClient = useQueryClient()
  const favoriteFn = useServerFn(setFavorite)
  const signedIn = useSignedInAction()
  const mutation = useMutation({
    mutationFn: () =>
      favoriteFn({
        data: { slug: article.slug, favorited: !article.favorited },
      }),
    onSuccess: (updated) => syncFavorite(queryClient, updated),
  })
  return {
    toggle: () => signedIn(() => mutation.mutate()),
    isPending: mutation.isPending,
    error: mutation.error,
  }
}

export function useFollow(profile: Profile) {
  const queryClient = useQueryClient()
  const followFn = useServerFn(setFollowing)
  const signedIn = useSignedInAction()
  const mutation = useMutation({
    mutationFn: () =>
      followFn({
        data: { username: profile.username, following: !profile.following },
      }),
    onSuccess: (updated) => syncFollow(queryClient, updated),
  })
  return {
    toggle: () => signedIn(() => mutation.mutate()),
    isPending: mutation.isPending,
    error: mutation.error,
  }
}

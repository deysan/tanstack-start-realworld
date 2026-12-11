import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import type { Article } from '#/api/types'
import { useCurrentUser } from '#/lib/auth'
import { errorsOf } from '#/lib/errors'
import { avatarUrl, formatDate } from '#/lib/format'
import { articleQuery } from '#/lib/queries'
import { deleteArticle, setFavorite } from '#/server/articles.functions'
import { setFollowing } from '#/server/profiles.functions'
import { ErrorMessages } from './ErrorMessages'

/** Author, date and the follow/favorite (or edit/delete) buttons of an article. */
export function ArticleMeta({ article }: { article: Article }) {
  const user = useCurrentUser()
  const { author } = article

  return (
    <div className="article-meta">
      <Link to="/profile/$username" params={{ username: author.username }}>
        <img src={avatarUrl(author.image)} alt={author.username} />
      </Link>
      <div className="info">
        <Link
          to="/profile/$username"
          params={{ username: author.username }}
          className="author"
        >
          {author.username}
        </Link>
        <span className="date">{formatDate(article.createdAt)}</span>
      </div>
      {user?.username === author.username ? (
        <AuthorActions slug={article.slug} />
      ) : (
        <ReaderActions article={article} signedIn={user !== null} />
      )}
    </div>
  )
}

function AuthorActions({ slug }: { slug: string }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const deleteFn = useServerFn(deleteArticle)
  const remove = useMutation({
    mutationFn: () => deleteFn({ data: { slug } }),
    onSuccess: async () => {
      await navigate({ to: '/' })
      queryClient.removeQueries({ queryKey: articleQuery(slug).queryKey })
      await queryClient.invalidateQueries({
        predicate: ({ queryKey: [key] }) =>
          key === 'articles' || key === 'feed' || key === 'tags',
      })
    },
  })

  return (
    <>
      <Link
        to="/editor/$slug"
        params={{ slug }}
        className="btn btn-sm btn-outline-secondary"
      >
        <i className="ion-edit" /> Edit Article
      </Link>{' '}
      <button
        type="button"
        className="btn btn-sm btn-outline-danger"
        disabled={remove.isPending}
        onClick={() => remove.mutate()}
      >
        <i className="ion-trash-a" /> Delete Article
      </button>
      <ErrorMessages errors={errorsOf(remove.error)} />
    </>
  )
}

function ReaderActions({
  article,
  signedIn,
}: {
  article: Article
  signedIn: boolean
}) {
  const { author, slug } = article
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const href = useRouterState({ select: (s) => s.location.href })
  const favoriteFn = useServerFn(setFavorite)
  const followFn = useServerFn(setFollowing)
  const articleKey = articleQuery(slug).queryKey

  const favorite = useMutation({
    mutationFn: () =>
      favoriteFn({ data: { slug, favorited: !article.favorited } }),
    onSuccess: (updated) => {
      queryClient.setQueryData(articleKey, updated)
      void queryClient.invalidateQueries({
        predicate: ({ queryKey: [key] }) =>
          key === 'articles' || key === 'feed',
      })
    },
  })

  const follow = useMutation({
    mutationFn: () =>
      followFn({
        data: { username: author.username, following: !author.following },
      }),
    onSuccess: (profile) => {
      queryClient.setQueryData(articleKey, (old) =>
        old ? { ...old, author: profile } : old,
      )
      void queryClient.invalidateQueries({ queryKey: ['feed'] })
      void queryClient.invalidateQueries({
        queryKey: ['profile', author.username],
      })
    },
  })

  // Signed-out readers go to sign in, then come back here.
  const guard = (action: () => void) => () =>
    signedIn
      ? action()
      : void navigate({ to: '/login', search: { redirect: href } })

  return (
    <>
      <button
        type="button"
        className={`btn btn-sm ${author.following ? 'btn-secondary' : 'btn-outline-secondary'}`}
        disabled={follow.isPending}
        onClick={guard(() => follow.mutate())}
      >
        <i className="ion-plus-round" />
        &nbsp; {author.following ? 'Unfollow' : 'Follow'} {author.username}
      </button>
      &nbsp;&nbsp;
      <button
        type="button"
        className={`btn btn-sm ${article.favorited ? 'btn-primary' : 'btn-outline-primary'}`}
        disabled={favorite.isPending}
        onClick={guard(() => favorite.mutate())}
      >
        <i className="ion-heart" />
        &nbsp; {article.favorited ? 'Unfavorite' : 'Favorite'} Article{' '}
        <span className="counter">({article.favoritesCount})</span>
      </button>
      <ErrorMessages errors={errorsOf(follow.error ?? favorite.error)} />
    </>
  )
}

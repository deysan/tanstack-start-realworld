import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import type { Article } from '#/api/types'
import { useCurrentUser } from '#/lib/auth'
import { errorsOf } from '#/lib/errors'
import { avatarUrl, formatDate } from '#/lib/format'
import { articleQuery } from '#/lib/queries'
import { useFavorite } from '#/lib/social'
import { deleteArticle } from '#/server/articles.functions'
import { ErrorMessages } from './ErrorMessages'
import { FollowButton } from './FollowButton'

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
        <ReaderActions article={article} />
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

function ReaderActions({ article }: { article: Article }) {
  const favorite = useFavorite(article)
  return (
    <>
      <FollowButton profile={article.author} />
      &nbsp;&nbsp;
      <button
        type="button"
        className={`btn btn-sm ${article.favorited ? 'btn-primary' : 'btn-outline-primary'}`}
        disabled={favorite.isPending}
        onClick={favorite.toggle}
      >
        <i className="ion-heart" />
        &nbsp; {article.favorited ? 'Unfavorite' : 'Favorite'} Article{' '}
        <span className="counter">({article.favoritesCount})</span>
      </button>
      <ErrorMessages errors={errorsOf(favorite.error)} />
    </>
  )
}

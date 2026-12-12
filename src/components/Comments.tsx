import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Comment } from '#/api/types'
import { useCurrentUser } from '#/lib/auth'
import { errorsOf } from '#/lib/errors'
import { avatarUrl, formatDate } from '#/lib/format'
import { commentsQuery } from '#/lib/queries'
import { addComment, deleteComment } from '#/server/articles.functions'
import { ErrorMessages } from './ErrorMessages'

export function Comments({ slug }: { slug: string }) {
  const user = useCurrentUser()
  const { data: comments } = useSuspenseQuery(commentsQuery(slug))

  return (
    <>
      {user ? (
        <CommentForm slug={slug} image={user.image} />
      ) : (
        <p>
          {/* Back to this article after signing in. */}
          <Link to="/login" search={{ redirect: `/article/${slug}` }}>
            Sign in
          </Link>{' '}
          or{' '}
          <Link to="/register" search={{ redirect: `/article/${slug}` }}>
            sign up
          </Link>{' '}
          to add comments on this article.
        </p>
      )}
      {comments.map((comment) => (
        <CommentCard
          key={comment.id}
          slug={slug}
          comment={comment}
          canDelete={user?.username === comment.author.username}
        />
      ))}
    </>
  )
}

function CommentForm({ slug, image }: { slug: string; image: string | null }) {
  const [body, setBody] = useState('')
  const queryClient = useQueryClient()
  const addFn = useServerFn(addComment)
  const add = useMutation({
    mutationFn: (text: string) => addFn({ data: { slug, body: text } }),
    onSuccess: (comment) => {
      setBody('')
      // The API lists comments newest first.
      queryClient.setQueryData(commentsQuery(slug).queryKey, (old = []) => [
        comment,
        ...old,
      ])
    },
  })

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    add.mutate(body)
  }

  return (
    <>
      <ErrorMessages errors={errorsOf(add.error)} />
      <form className="card comment-form" onSubmit={onSubmit}>
        <div className="card-block">
          <textarea
            className="form-control"
            placeholder="Write a comment..."
            aria-label="Comment"
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>
        <div className="card-footer">
          <img src={avatarUrl(image)} className="comment-author-img" alt="" />
          <button
            type="submit"
            className="btn btn-sm btn-primary"
            disabled={add.isPending}
          >
            Post Comment
          </button>
        </div>
      </form>
    </>
  )
}

function CommentCard({
  slug,
  comment,
  canDelete,
}: {
  slug: string
  comment: Comment
  canDelete: boolean
}) {
  const { author } = comment
  const queryClient = useQueryClient()
  const deleteFn = useServerFn(deleteComment)
  const remove = useMutation({
    mutationFn: () => deleteFn({ data: { slug, id: comment.id } }),
    onSuccess: () =>
      queryClient.setQueryData(commentsQuery(slug).queryKey, (old = []) =>
        old.filter((c) => c.id !== comment.id),
      ),
  })

  return (
    <div className="card">
      <div className="card-block">
        <p className="card-text">{comment.body}</p>
      </div>
      <div className="card-footer">
        <Link
          to="/profile/$username"
          params={{ username: author.username }}
          className="comment-author"
        >
          <img
            src={avatarUrl(author.image)}
            className="comment-author-img"
            alt={author.username}
          />
        </Link>
        &nbsp;
        <Link
          to="/profile/$username"
          params={{ username: author.username }}
          className="comment-author"
        >
          {author.username}
        </Link>
        <span className="date-posted">{formatDate(comment.createdAt)}</span>
        {canDelete && (
          <span className="mod-options">
            <button
              type="button"
              className="mod-options-button"
              aria-label="Delete comment"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              <i className="ion-trash-a" />
            </button>
          </span>
        )}
      </div>
      <ErrorMessages errors={errorsOf(remove.error)} />
    </div>
  )
}

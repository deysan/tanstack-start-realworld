import { Link, useNavigate } from '@tanstack/react-router'
import type { ArticleListItem } from '#/api/types'
import { avatarUrl, formatDate } from '#/lib/format'

export function ArticlePreview({ article }: { article: ArticleListItem }) {
  const navigate = useNavigate()
  const { author } = article

  return (
    <div className="article-preview">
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
        <button
          type="button"
          className={`btn btn-sm pull-xs-right ${article.favorited ? 'btn-primary' : 'btn-outline-primary'}`}
          aria-label={
            article.favorited ? 'Unfavorite article' : 'Favorite article'
          }
          // Favoriting needs a signed-in user; wired up with auth.
          onClick={() => navigate({ to: '/login' })}
        >
          <i className="ion-heart" /> {article.favoritesCount}
        </button>
      </div>
      <Link
        to="/article/$slug"
        params={{ slug: article.slug }}
        className="preview-link"
      >
        <h1>{article.title}</h1>
        <p>{article.description}</p>
        <span>Read more...</span>
        <ul className="tag-list">
          {article.tagList.map((tag) => (
            <li key={tag} className="tag-default tag-pill tag-outline">
              {tag}
            </li>
          ))}
        </ul>
      </Link>
    </div>
  )
}

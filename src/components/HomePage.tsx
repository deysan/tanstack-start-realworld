import { Link } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import { Suspense } from 'react'
import type { ArticlesFilter } from '#/server/articles.functions'
import { ArticleList } from './ArticleList'
import { QueryErrorBoundary } from './ErrorBoundary'
import { Loading } from './Loading'
import { PopularTags } from './PopularTags'

interface Props {
  /** Set on /tag/$tag: shows the tag tab as active. */
  tag?: string
  page: number
  filter: ArticlesFilter
  linkFor: (page: number) => LinkProps
}

function LoadError({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div className="article-preview">
      <ul className="error-messages">
        <li>{error.message || 'Something went wrong'}</li>
      </ul>
      <button
        type="button"
        className="btn btn-sm btn-outline-secondary"
        onClick={retry}
      >
        Try again
      </button>
    </div>
  )
}

export function HomePage({ tag, page, filter, linkFor }: Props) {
  return (
    <div className="home-page">
      <div className="banner">
        <div className="container">
          <h1 className="logo-font">conduit</h1>
          <p>A place to share your knowledge.</p>
        </div>
      </div>

      <div className="container page">
        <div className="row">
          <div className="col-md-9">
            <div className="feed-toggle">
              <ul className="nav nav-pills outline-active">
                <li className="nav-item">
                  <Link to="/" className={`nav-link${tag ? '' : ' active'}`}>
                    Global Feed
                  </Link>
                </li>
                {tag && (
                  <li className="nav-item">
                    <Link
                      to="/tag/$tag"
                      params={{ tag }}
                      className="nav-link active"
                    >
                      <i className="ion-pound" /> {tag}
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <QueryErrorBoundary fallback={LoadError}>
              <Suspense fallback={<Loading text="Loading articles..." />}>
                <ArticleList filter={filter} page={page} linkFor={linkFor} />
              </Suspense>
            </QueryErrorBoundary>
          </div>

          <div className="col-md-3">
            <div className="sidebar">
              <p>Popular Tags</p>
              <QueryErrorBoundary fallback={LoadError}>
                <Suspense fallback={<Loading text="Loading tags..." />}>
                  <PopularTags />
                </Suspense>
              </QueryErrorBoundary>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

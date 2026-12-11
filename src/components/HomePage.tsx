import { Link } from '@tanstack/react-router'
import { Suspense } from 'react'
import { useCurrentUser } from '#/lib/auth'
import { ArticleList } from './ArticleList'
import { QueryErrorBoundary } from './ErrorBoundary'
import { Loading } from './Loading'
import { PopularTags } from './PopularTags'

type ListProps = Parameters<typeof ArticleList>[0]

interface Props extends ListProps {
  /** Which tab is active: Your Feed, Global Feed or a tag. */
  tab: { kind: 'feed' } | { kind: 'global' } | { kind: 'tag'; tag: string }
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

export function HomePage({ tab, query, page, linkFor }: Props) {
  const user = useCurrentUser()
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
                {user && (
                  <li className="nav-item">
                    <Link
                      to="/"
                      search={{ feed: 'following' }}
                      className={`nav-link${tab.kind === 'feed' ? ' active' : ''}`}
                    >
                      Your Feed
                    </Link>
                  </li>
                )}
                <li className="nav-item">
                  <Link
                    to="/"
                    className={`nav-link${tab.kind === 'global' ? ' active' : ''}`}
                  >
                    Global Feed
                  </Link>
                </li>
                {tab.kind === 'tag' && (
                  <li className="nav-item">
                    <Link
                      to="/tag/$tag"
                      params={{ tag: tab.tag }}
                      className="nav-link active"
                    >
                      <i className="ion-pound" /> {tab.tag}
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <QueryErrorBoundary fallback={LoadError}>
              <Suspense fallback={<Loading text="Loading articles..." />}>
                <ArticleList query={query} page={page} linkFor={linkFor} />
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

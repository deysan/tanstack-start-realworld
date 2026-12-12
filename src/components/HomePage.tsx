import { Link } from '@tanstack/react-router'
import { Suspense } from 'react'
import { useCurrentUser } from '#/lib/auth'
import { ArticleListSection } from './ArticleList'
import { ListLoadError, QueryErrorBoundary } from './ErrorBoundary'
import { Loading } from './Loading'
import { PopularTags } from './PopularTags'

// The tab is chosen by `tab.kind`, not the router: `/` also matches `/?feed=following`.
const NO_AUTO_ACTIVE = {}

type ListProps = Parameters<typeof ArticleListSection>[0]

interface Props extends ListProps {
  /** Which tab is active: Your Feed, Global Feed or a tag. */
  tab: { kind: 'feed' } | { kind: 'global' } | { kind: 'tag'; tag: string }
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
                      activeProps={NO_AUTO_ACTIVE}
                      className={`nav-link${tab.kind === 'feed' ? ' active' : ''}`}
                    >
                      Your Feed
                    </Link>
                  </li>
                )}
                <li className="nav-item">
                  <Link
                    to="/"
                    activeProps={NO_AUTO_ACTIVE}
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

            <ArticleListSection
              query={query}
              page={page}
              linkFor={linkFor}
              empty={tab.kind === 'feed' ? <EmptyFeed /> : undefined}
            />
          </div>

          <div className="col-md-3">
            <div className="sidebar">
              <p>Popular Tags</p>
              <QueryErrorBoundary fallback={ListLoadError}>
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

function EmptyFeed() {
  return (
    <>
      Your feed is empty. Follow some authors, or read the{' '}
      <Link to="/">Global Feed</Link>.
    </>
  )
}

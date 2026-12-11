import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, Outlet, createFileRoute, notFound } from '@tanstack/react-router'
import { FollowButton } from '#/components/FollowButton'
import { useCurrentUser } from '#/lib/auth'
import { ApiError } from '#/lib/errors'
import { avatarUrl } from '#/lib/format'
import { profileQuery } from '#/lib/queries'

export const Route = createFileRoute('/profile/$username')({
  loader: async ({ context: { queryClient }, params: { username } }) => {
    // Awaited: the title and a real 404 need the profile.
    try {
      await queryClient.ensureQueryData(profileQuery(username))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound()
      throw error
    }
  },
  head: ({ params }) => ({ meta: [{ title: `${params.username} — Conduit` }] }),
  component: ProfilePage,
})

const tabProps = {
  className: 'nav-link',
  activeProps: { className: 'active' },
  activeOptions: { exact: true, includeSearch: false },
} as const

function ProfilePage() {
  const { username } = Route.useParams()
  const user = useCurrentUser()
  const { data: profile } = useSuspenseQuery(profileQuery(username))

  return (
    <div className="profile-page">
      <div className="user-info">
        <div className="container">
          <div className="row">
            <div className="col-xs-12 col-md-10 offset-md-1">
              <img
                src={avatarUrl(profile.image)}
                className="user-img"
                alt={profile.username}
              />
              <h4>{profile.username}</h4>
              {profile.bio && <p>{profile.bio}</p>}
              {user?.username === profile.username ? (
                <Link
                  to="/settings"
                  className="btn btn-sm btn-outline-secondary action-btn"
                >
                  <i className="ion-gear-a" />
                  &nbsp; Edit Profile Settings
                </Link>
              ) : (
                <FollowButton profile={profile} className="action-btn" />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="row">
          <div className="col-xs-12 col-md-10 offset-md-1">
            <div className="articles-toggle">
              <ul className="nav nav-pills outline-active">
                <li className="nav-item">
                  <Link
                    to="/profile/$username"
                    params={{ username }}
                    {...tabProps}
                  >
                    My Articles
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    to="/profile/$username/favorites"
                    params={{ username }}
                    {...tabProps}
                  >
                    Favorited Articles
                  </Link>
                </li>
              </ul>
            </div>
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

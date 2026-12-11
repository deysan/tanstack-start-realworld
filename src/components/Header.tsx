import { Link } from '@tanstack/react-router'
import { useCurrentUser } from '#/lib/auth'
import { avatarUrl } from '#/lib/format'

const active = { className: 'active' }

export function Header() {
  const user = useCurrentUser()

  return (
    <nav className="navbar navbar-light">
      <div className="container">
        <Link to="/" className="navbar-brand">
          conduit
        </Link>
        <ul className="nav navbar-nav pull-xs-right">
          <li className="nav-item">
            <Link
              to="/"
              className="nav-link"
              activeProps={active}
              activeOptions={{ exact: true, includeSearch: false }}
            >
              Home
            </Link>
          </li>
          {user ? (
            <>
              <li className="nav-item">
                <Link to="/editor" className="nav-link" activeProps={active}>
                  <i className="ion-compose" />
                  &nbsp;New Article
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/settings" className="nav-link" activeProps={active}>
                  <i className="ion-gear-a" />
                  &nbsp;Settings
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  to="/profile/$username"
                  params={{ username: user.username }}
                  className="nav-link"
                  activeProps={active}
                >
                  <img
                    src={avatarUrl(user.image)}
                    className="user-pic"
                    alt=""
                  />
                  {user.username}
                </Link>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <Link to="/login" className="nav-link" activeProps={active}>
                  Sign in
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/register" className="nav-link" activeProps={active}>
                  Sign up
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  )
}

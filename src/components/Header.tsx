import { Link } from '@tanstack/react-router'

export function Header() {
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
              activeProps={{ className: 'active' }}
              activeOptions={{ exact: true, includeSearch: false }}
            >
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/login"
              className="nav-link"
              activeProps={{ className: 'active' }}
            >
              Sign in
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/register"
              className="nav-link"
              activeProps={{ className: 'active' }}
            >
              Sign up
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}

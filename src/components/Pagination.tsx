import { Link } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'

interface Props {
  page: number
  pages: number
  /** Builds the link for a page number, so the list works on any route. */
  linkFor: (page: number) => LinkProps
}

export function Pagination({ page, pages, linkFor }: Props) {
  if (pages <= 1) return null

  return (
    <nav>
      <ul className="pagination">
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <li key={n} className={`page-item${n === page ? ' active' : ''}`}>
            <Link
              {...linkFor(n)}
              // Only the `li` marks the current page; the router would also
              // mark page 1, since `/` matches `/?page=2`.
              activeProps={{}}
              className="page-link"
              aria-current={n === page ? 'page' : undefined}
            >
              {n}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

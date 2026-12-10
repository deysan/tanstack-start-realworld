import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { tagsQuery } from '#/lib/queries'

export function PopularTags() {
  const { data } = useSuspenseQuery(tagsQuery())

  if (data.tags.length === 0) return <div>No tags are here... yet.</div>

  return (
    <div className="tag-list">
      {data.tags.map((tag) => (
        <Link
          key={tag}
          to="/tag/$tag"
          params={{ tag }}
          className="tag-pill tag-default"
        >
          {tag}
        </Link>
      ))}
    </div>
  )
}

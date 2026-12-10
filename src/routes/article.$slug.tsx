import { createFileRoute } from '@tanstack/react-router'

// Placeholder: built in a later step.
export const Route = createFileRoute('/article/$slug')({ component: Page })

function Page() {
  return (
    <div className="container page">
      <p>The article page is coming soon.</p>
    </div>
  )
}

import { createFileRoute } from '@tanstack/react-router'

// Placeholder: built in a later step.
export const Route = createFileRoute('/profile/$username')({ component: Page })

function Page() {
  return (
    <div className="container page">
      <p>The profile page is coming soon.</p>
    </div>
  )
}

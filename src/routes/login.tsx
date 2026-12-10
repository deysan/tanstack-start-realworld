import { createFileRoute } from '@tanstack/react-router'

// Placeholder: built in a later step.
export const Route = createFileRoute('/login')({ component: Page })

function Page() {
  return (
    <div className="container page">
      <p>Sign in is coming soon.</p>
    </div>
  )
}

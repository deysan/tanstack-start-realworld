import { createFileRoute } from '@tanstack/react-router'

// Placeholder: built in a later step.
export const Route = createFileRoute('/register')({ component: Page })

function Page() {
  return (
    <div className="container page">
      <p>Sign up is coming soon.</p>
    </div>
  )
}

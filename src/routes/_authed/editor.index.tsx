import { createFileRoute } from '@tanstack/react-router'

// Placeholder: built in a later step.
export const Route = createFileRoute('/_authed/editor/')({ component: Page })

function Page() {
  return (
    <div className="container page">
      <p>The editor is coming soon.</p>
    </div>
  )
}

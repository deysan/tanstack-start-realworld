import { createFileRoute } from '@tanstack/react-router'

// Placeholder: the editor comes in a later step.
export const Route = createFileRoute('/_authed/editor/$slug')({
  component: Page,
})

function Page() {
  return (
    <div className="container page">
      <p>The editor is coming soon.</p>
    </div>
  )
}

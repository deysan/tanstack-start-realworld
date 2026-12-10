/**
 * Loading text plus a hint that appears (via a CSS animation delay, so it works
 * in streamed SSR HTML before hydration) when the API is waking up on Render.
 */
export function Loading({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="loading">
      {text}
      <span className="cold-start-hint">
        The server is waking up after a nap. This can take up to a minute.
      </span>
    </div>
  )
}

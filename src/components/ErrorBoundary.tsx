import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { Component } from 'react'
import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback: (props: { error: Error; retry: () => void }) => ReactNode
}

class Boundary extends Component<
  Props & { onReset: () => void },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  retry = () => {
    this.props.onReset()
    this.setState({ error: null })
  }

  render() {
    const { error } = this.state
    if (error) return this.props.fallback({ error, retry: this.retry })
    return this.props.children
  }
}

/** Catches a failed query in one part of the page and offers a retry. */
export function QueryErrorBoundary(props: Props) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => <Boundary {...props} onReset={reset} />}
    </QueryErrorResetBoundary>
  )
}

/** Fallback for a list section: the error and a retry button. */
export function ListLoadError({
  error,
  retry,
}: {
  error: Error
  retry: () => void
}) {
  return (
    <div className="article-preview">
      <ul className="error-messages">
        <li>{error.message || 'Something went wrong'}</li>
      </ul>
      <button
        type="button"
        className="btn btn-sm btn-outline-secondary"
        onClick={retry}
      >
        Try again
      </button>
    </div>
  )
}

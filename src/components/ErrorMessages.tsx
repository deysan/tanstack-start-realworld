import type { ApiErrors } from '#/api/types'
import { errorMessages } from '#/lib/errors'

export function ErrorMessages({ errors }: { errors?: ApiErrors | null }) {
  if (!errors) return null
  const messages = errorMessages(errors)
  if (messages.length === 0) return null
  return (
    <ul className="error-messages">
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  )
}

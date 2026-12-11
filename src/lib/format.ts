const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  // Fixed zone so the server and the browser render the same text (no hydration mismatch).
  timeZone: 'UTC',
})

export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso))
}

export const DEFAULT_AVATAR = '/default-avatar.svg'

/** The user's image if it is an http(s) URL, otherwise the default avatar. */
export function avatarUrl(image: string | null | undefined): string {
  const url = image?.trim()
  return url && /^https?:\/\//i.test(url) ? url : DEFAULT_AVATAR
}

export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize))
}

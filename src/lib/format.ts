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

export function avatarUrl(image: string | null | undefined): string {
  return image?.trim() ? image : DEFAULT_AVATAR
}

export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize))
}

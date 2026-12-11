import { describe, expect, it } from 'vitest'
import { avatarUrl, DEFAULT_AVATAR, formatDate, pageCount } from './format'

describe('formatDate', () => {
  it('formats in UTC so server and browser agree', () => {
    expect(formatDate('2024-01-20T23:30:00.000Z')).toBe('January 20, 2024')
  })
})

describe('avatarUrl', () => {
  it('falls back to the default avatar for null or blank images', () => {
    expect(avatarUrl(null)).toBe(DEFAULT_AVATAR)
    expect(avatarUrl('  ')).toBe(DEFAULT_AVATAR)
    expect(avatarUrl('https://example.com/a.png')).toBe(
      'https://example.com/a.png',
    )
  })

  it('ignores images that are not http(s) URLs', () => {
    expect(avatarUrl('javascript:alert(1)')).toBe(DEFAULT_AVATAR)
    expect(avatarUrl('data:text/html,<script>alert(1)</script>')).toBe(
      DEFAULT_AVATAR,
    )
  })
})

describe('pageCount', () => {
  it('rounds up and never returns less than one page', () => {
    expect(pageCount(0, 10)).toBe(1)
    expect(pageCount(10, 10)).toBe(1)
    expect(pageCount(11, 10)).toBe(2)
  })
})

import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import type { Article, ArticlesResponse } from '#/api/types'
import { syncFavorite, syncFollow } from './social'

vi.mock('#/server/articles.functions', () => ({
  setFavorite: vi.fn<() => void>(),
}))
vi.mock('#/server/profiles.functions', () => ({
  setFollowing: vi.fn<() => void>(),
}))

const jake = { username: 'jake', bio: null, image: null, following: false }
const article: Article = {
  slug: 'dragons',
  title: 'Dragons',
  description: '',
  body: '',
  tagList: [],
  createdAt: '2024-01-20T10:00:00.000Z',
  updatedAt: '2024-01-20T10:00:00.000Z',
  favorited: false,
  favoritesCount: 1,
  author: jake,
}
const other = {
  ...article,
  slug: 'other',
  author: { ...jake, username: 'ann' },
}

function seed() {
  const queryClient = new QueryClient()
  const list: ArticlesResponse = {
    articles: [article, other],
    articlesCount: 2,
  }
  queryClient.setQueryData(['articles', { offset: 0 }], list)
  queryClient.setQueryData(['feed', { offset: 0 }], list)
  queryClient.setQueryData(['article', 'dragons'], article)
  return queryClient
}

const listOf = (queryClient: QueryClient, key: string) =>
  queryClient.getQueryData<ArticlesResponse>([key, { offset: 0 }])!.articles

describe('syncFavorite', () => {
  it('updates every cached copy of the article and marks lists stale', () => {
    const queryClient = seed()
    syncFavorite(queryClient, {
      ...article,
      favorited: true,
      favoritesCount: 2,
    })

    for (const key of ['articles', 'feed']) {
      expect(listOf(queryClient, key)[0]).toMatchObject({
        favorited: true,
        favoritesCount: 2,
      })
      expect(listOf(queryClient, key)[1]).toBe(other)
      expect(
        queryClient.getQueryState([key, { offset: 0 }])!.isInvalidated,
      ).toBe(true)
    }
    expect(
      queryClient.getQueryData<Article>(['article', 'dragons'])!.favorited,
    ).toBe(true)
  })
})

describe('syncFollow', () => {
  it('updates the profile and the author of their articles', () => {
    const queryClient = seed()
    const followed = { ...jake, following: true }
    syncFollow(queryClient, followed)

    expect(queryClient.getQueryData(['profile', 'jake'])).toEqual(followed)
    expect(listOf(queryClient, 'articles')[0].author).toEqual(followed)
    expect(listOf(queryClient, 'articles')[1].author.following).toBe(false)
    expect(
      queryClient.getQueryData<Article>(['article', 'dragons'])!.author,
    ).toEqual(followed)
  })
})

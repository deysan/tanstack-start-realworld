import type { components } from './schema'

type Schemas = components['schemas']

export type Profile = Schemas['Profile']
export type ArticleListItem = Schemas['ArticleListItem']
export type Article = Schemas['Article']
export type ArticlesResponse = Schemas['ArticlesResponse']
export type TagsResponse = Schemas['TagsResponse']
export type AuthUser = Schemas['AuthUser']
export type Comment = Schemas['Comment']

/** Error body of the API: `{ errors: { field: ['message'] } }`. */
export type ApiErrors = Record<string, string[]>
export type ArticleResponse = Schemas['ArticleResponse']
export type CommentResponse = Schemas['CommentResponse']
export type CommentsResponse = Schemas['CommentsResponse']
export type ProfileResponse = Schemas['ProfileResponse']

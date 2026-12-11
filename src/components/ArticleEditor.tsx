import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import type { Article } from '#/api/types'
import { errorsOf } from '#/lib/errors'
import { articleQuery } from '#/lib/queries'
import { createArticle, updateArticle } from '#/server/articles.functions'
import { ErrorMessages } from './ErrorMessages'

/** Adds a tag unless it is blank or already there. */
export function addTag(tags: string[], input: string): string[] {
  const tag = input.trim()
  return tag && !tags.includes(tag) ? [...tags, tag] : tags
}

/** New article form, or the edit form when given the article. */
export function ArticleEditor({ article }: { article?: Article }) {
  const [title, setTitle] = useState(article?.title ?? '')
  const [description, setDescription] = useState(article?.description ?? '')
  const [body, setBody] = useState(article?.body ?? '')
  const [tagList, setTagList] = useState(article?.tagList ?? [])
  const [tagInput, setTagInput] = useState('')

  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const createFn = useServerFn(createArticle)
  const updateFn = useServerFn(updateArticle)

  const save = useMutation({
    mutationFn: (input: {
      title: string
      description: string
      body: string
      tagList: string[]
    }) =>
      article
        ? updateFn({ data: { slug: article.slug, ...input } })
        : createFn({ data: input }),
    onSuccess: async (saved) => {
      // The slug follows the title, so an edit can move the article.
      if (article && article.slug !== saved.slug)
        queryClient.removeQueries({
          queryKey: articleQuery(article.slug).queryKey,
        })
      queryClient.setQueryData(articleQuery(saved.slug).queryKey, saved)
      await queryClient.invalidateQueries({
        predicate: ({ queryKey: [key] }) =>
          key === 'articles' || key === 'feed' || key === 'tags',
        refetchType: 'none',
      })
      await navigate({ to: '/article/$slug', params: { slug: saved.slug } })
    },
  })

  function onTagKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return
    // Enter adds the tag instead of submitting the form.
    event.preventDefault()
    setTagList((tags) => addTag(tags, tagInput))
    setTagInput('')
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // A tag typed but not yet added with Enter still counts.
    save.mutate({
      title,
      description,
      body,
      tagList: addTag(tagList, tagInput),
    })
  }

  return (
    <div className="editor-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-10 offset-md-1 col-xs-12">
            <ErrorMessages errors={errorsOf(save.error)} />

            <form onSubmit={onSubmit}>
              <fieldset disabled={save.isPending}>
                <fieldset className="form-group">
                  <input
                    type="text"
                    name="title"
                    className="form-control form-control-lg"
                    placeholder="Article Title"
                    aria-label="Article Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </fieldset>
                <fieldset className="form-group">
                  <input
                    type="text"
                    name="description"
                    className="form-control"
                    placeholder="What's this article about?"
                    aria-label="What's this article about?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </fieldset>
                <fieldset className="form-group">
                  <textarea
                    name="body"
                    className="form-control"
                    rows={8}
                    placeholder="Write your article (in markdown)"
                    aria-label="Write your article (in markdown)"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  />
                </fieldset>
                <fieldset className="form-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter tags"
                    aria-label="Enter tags"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={onTagKeyDown}
                  />
                  <div className="tag-list">
                    {tagList.map((tag) => (
                      <span key={tag} className="tag-default tag-pill">
                        <button
                          type="button"
                          className="tag-remove"
                          aria-label={`Remove tag ${tag}`}
                          onClick={() =>
                            setTagList((tags) => tags.filter((t) => t !== tag))
                          }
                        >
                          <i className="ion-close-round" />
                        </button>{' '}
                        {tag}
                      </span>
                    ))}
                  </div>
                </fieldset>
                <button
                  type="submit"
                  className="btn btn-lg pull-xs-right btn-primary"
                >
                  Publish Article
                </button>
              </fieldset>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

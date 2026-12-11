import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import type { FormEvent } from 'react'
import { ErrorMessages } from '#/components/ErrorMessages'
import { useSetSession } from '#/lib/auth'
import { errorsOf } from '#/lib/errors'
import { settingsQuery } from '#/lib/queries'
import { logout, updateSettings } from '#/server/auth.functions'

export const Route = createFileRoute('/_authed/settings')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(settingsQuery()),
  head: () => ({ meta: [{ title: 'Settings — Conduit' }] }),
  component: Settings,
})

function Settings() {
  const { data: settings } = useSuspenseQuery(settingsQuery())
  const updateFn = useServerFn(updateSettings)
  const logoutFn = useServerFn(logout)
  const setSession = useSetSession()
  const navigate = useNavigate()

  const update = useMutation({
    mutationFn: (form: FormData) => {
      const field = (name: string) => String(form.get(name) ?? '')
      return updateFn({
        data: {
          image: field('image'),
          username: field('username'),
          bio: field('bio'),
          email: field('email'),
          password: field('password'),
        },
      })
    },
    onSuccess: async (user) => {
      await setSession(user)
      await navigate({
        to: '/profile/$username',
        params: { username: user.username },
      })
    },
  })

  const signOut = useMutation({
    mutationFn: () => logoutFn(),
    onSuccess: async () => {
      await setSession(null)
      await navigate({ to: '/' })
    },
  })

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    update.mutate(new FormData(event.currentTarget))
  }

  return (
    <div className="settings-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-6 offset-md-3 col-xs-12">
            <h1 className="text-xs-center">Your Settings</h1>

            <ErrorMessages errors={errorsOf(update.error ?? signOut.error)} />

            <form onSubmit={onSubmit}>
              <fieldset disabled={update.isPending}>
                <fieldset className="form-group">
                  <input
                    className="form-control"
                    type="text"
                    name="image"
                    placeholder="URL of profile picture"
                    aria-label="URL of profile picture"
                    defaultValue={settings.image ?? ''}
                  />
                </fieldset>
                <fieldset className="form-group">
                  <input
                    className="form-control form-control-lg"
                    type="text"
                    name="username"
                    placeholder="Your Name"
                    aria-label="Your Name"
                    autoComplete="username"
                    defaultValue={settings.username}
                  />
                </fieldset>
                <fieldset className="form-group">
                  <textarea
                    className="form-control form-control-lg"
                    rows={8}
                    name="bio"
                    placeholder="Short bio about you"
                    aria-label="Short bio about you"
                    defaultValue={settings.bio ?? ''}
                  />
                </fieldset>
                <fieldset className="form-group">
                  <input
                    className="form-control form-control-lg"
                    type="email"
                    name="email"
                    placeholder="Email"
                    aria-label="Email"
                    autoComplete="email"
                    defaultValue={settings.email}
                  />
                </fieldset>
                <fieldset className="form-group">
                  <input
                    className="form-control form-control-lg"
                    type="password"
                    name="password"
                    placeholder="New Password"
                    aria-label="New Password"
                    autoComplete="new-password"
                  />
                </fieldset>
                <button
                  type="submit"
                  className="btn btn-lg btn-primary pull-xs-right"
                >
                  Update Settings
                </button>
              </fieldset>
            </form>
            <hr />
            <button
              type="button"
              className="btn btn-outline-danger"
              disabled={signOut.isPending}
              onClick={() => signOut.mutate()}
            >
              Or click here to logout.
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

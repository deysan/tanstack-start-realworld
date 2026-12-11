import { useMutation } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useSetSession } from '#/lib/auth'
import { logout } from '#/server/auth.functions'

export const Route = createFileRoute('/_authed/settings')({
  head: () => ({ meta: [{ title: 'Settings — Conduit' }] }),
  component: Settings,
})

// The profile form comes with the settings step; for now this page signs out.
function Settings() {
  const logoutFn = useServerFn(logout)
  const setSession = useSetSession()
  const navigate = useNavigate()
  const signOut = useMutation({
    mutationFn: () => logoutFn(),
    onSuccess: async () => {
      await setSession(null)
      await navigate({ to: '/' })
    },
  })

  return (
    <div className="settings-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-6 offset-md-3 col-xs-12">
            <h1 className="text-xs-center">Your Settings</h1>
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

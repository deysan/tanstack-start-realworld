import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

/** Pages under `_authed/` need a signed-in user; the API still checks the token. */
export const Route = createFileRoute('/_authed')({
  beforeLoad: ({ context, location }) => {
    if (!context.user) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
    return { user: context.user }
  },
  component: Outlet,
})

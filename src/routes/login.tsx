import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthForm } from '#/components/AuthForm'
import { redirectSearchSchema } from '#/lib/search'

export const Route = createFileRoute('/login')({
  validateSearch: redirectSearchSchema,
  beforeLoad: ({ context }) => {
    if (context.user) throw redirect({ to: '/' })
  },
  head: () => ({ meta: [{ title: 'Sign in — Conduit' }] }),
  component: Login,
})

function Login() {
  const { redirect: redirectTo } = Route.useSearch()
  return <AuthForm mode="login" redirectTo={redirectTo} />
}

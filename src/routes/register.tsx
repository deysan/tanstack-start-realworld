import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthForm } from '#/components/AuthForm'
import { redirectSearchSchema } from '#/lib/search'

export const Route = createFileRoute('/register')({
  validateSearch: redirectSearchSchema,
  beforeLoad: ({ context }) => {
    if (context.user) throw redirect({ to: '/' })
  },
  head: () => ({ meta: [{ title: 'Sign up — Conduit' }] }),
  component: Register,
})

function Register() {
  const { redirect: redirectTo } = Route.useSearch()
  return <AuthForm mode="register" redirectTo={redirectTo} />
}

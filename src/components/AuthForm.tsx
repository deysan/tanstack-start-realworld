import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import type { FormEvent } from 'react'
import type { ApiErrors } from '#/api/types'
import { useSetSession } from '#/lib/auth'
import { login, register } from '#/server/auth.functions'
import { ErrorMessages } from './ErrorMessages'

interface Props {
  mode: 'login' | 'register'
  /** Where to go after signing in (from a guarded page), defaults to home. */
  redirectTo?: string
}

export function AuthForm({ mode, redirectTo }: Props) {
  const isRegister = mode === 'register'
  const loginFn = useServerFn(login)
  const registerFn = useServerFn(register)
  const setSession = useSetSession()
  const navigate = useNavigate()

  const mutation = useMutation({
    mutationFn: (form: FormData) => {
      const email = String(form.get('email') ?? '')
      const password = String(form.get('password') ?? '')
      return isRegister
        ? registerFn({
            data: {
              username: String(form.get('username') ?? ''),
              email,
              password,
            },
          })
        : loginFn({ data: { email, password } })
    },
    onSuccess: async (result) => {
      if (result.errors) return
      await setSession(result.user)
      // Only same-site paths: never follow an absolute URL from the query string.
      const to =
        redirectTo?.startsWith('/') && !redirectTo.startsWith('//')
          ? redirectTo
          : '/'
      await navigate({ to })
    },
  })

  const errors: ApiErrors | undefined =
    mutation.data?.errors ??
    (mutation.error
      ? { '': [mutation.error.message || 'Something went wrong'] }
      : undefined)

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate(new FormData(event.currentTarget))
  }

  return (
    <div className="auth-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-6 offset-md-3 col-xs-12">
            <h1 className="text-xs-center">
              {isRegister ? 'Sign up' : 'Sign in'}
            </h1>
            <p className="text-xs-center">
              {isRegister ? (
                <Link to="/login" search={{ redirect: redirectTo }}>
                  Have an account?
                </Link>
              ) : (
                <Link to="/register" search={{ redirect: redirectTo }}>
                  Need an account?
                </Link>
              )}
            </p>

            <ErrorMessages errors={errors} />

            <form onSubmit={onSubmit}>
              <fieldset disabled={mutation.isPending}>
                {isRegister && (
                  <fieldset className="form-group">
                    <input
                      className="form-control form-control-lg"
                      type="text"
                      name="username"
                      placeholder="Username"
                      autoComplete="username"
                      required
                    />
                  </fieldset>
                )}
                <fieldset className="form-group">
                  <input
                    className="form-control form-control-lg"
                    type="email"
                    name="email"
                    placeholder="Email"
                    autoComplete="email"
                    required
                  />
                </fieldset>
                <fieldset className="form-group">
                  <input
                    className="form-control form-control-lg"
                    type="password"
                    name="password"
                    placeholder="Password"
                    autoComplete={
                      isRegister ? 'new-password' : 'current-password'
                    }
                    required
                  />
                </fieldset>
                <button
                  type="submit"
                  className="btn btn-lg btn-primary pull-xs-right"
                >
                  {isRegister ? 'Sign up' : 'Sign in'}
                </button>
              </fieldset>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

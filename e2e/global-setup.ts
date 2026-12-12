// The suite's cross-user tests (TEST_MODE=ssr) expect a user `johndoe` with
// at least one article, as on the demo backend. A fresh API has neither, so
// this creates them once; on later runs it finds them and does nothing.

const USER = {
  username: 'johndoe',
  email: 'johndoe@e2e.test',
  password: 'password123',
}

async function call(path: string, init: RequestInit & { token?: string } = {}) {
  const { token, ...rest } = init
  const res = await fetch(`${process.env.API_BASE}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
  })
  return { status: res.status, body: await res.json().catch(() => null) }
}

async function tokenFor(): Promise<string> {
  const login = await call('/users/login', {
    method: 'POST',
    body: JSON.stringify({
      user: { email: USER.email, password: USER.password },
    }),
  })
  if (login.status === 200) return login.body.user.token

  const register = await call('/users', {
    method: 'POST',
    body: JSON.stringify({ user: USER }),
  })
  if (register.status === 201 || register.status === 200)
    return register.body.user.token

  throw new Error(
    `Cannot sign in or register ${USER.username} (${register.status}): ${JSON.stringify(register.body)}`,
  )
}

export default async function globalSetup() {
  const token = await tokenFor()

  const articles = await call(`/articles?author=${USER.username}&limit=1`)
  if (articles.body?.articlesCount > 0) return

  const created = await call('/articles', {
    method: 'POST',
    token,
    body: JSON.stringify({
      article: {
        title: 'Welcome to Conduit',
        description: 'Seed article for the e2e suite',
        body: 'This article exists so the cross-user e2e tests have something to read.',
        tagList: ['welcome'],
      },
    }),
  })
  if (created.status !== 201 && created.status !== 200) {
    throw new Error(`Cannot create the seed article (${created.status})`)
  }
}

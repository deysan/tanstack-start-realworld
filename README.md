# TanStack Start RealWorld

[![CI](https://github.com/deysan/tanstack-start-realworld/actions/workflows/ci.yml/badge.svg)](https://github.com/deysan/tanstack-start-realworld/actions/workflows/ci.yml)

A frontend for **Conduit**, a Medium-like blogging platform, built to the [RealWorld](https://docs.realworld.show/) spec with TanStack Start, React and TypeScript. It runs on top of [nestjs-realworld-api](https://github.com/deysan/nestjs-realworld-api), and works with any RealWorld backend.

It passes the official [RealWorld e2e suite](https://github.com/realworld-apps/realworld/tree/main/specs/e2e) in `ssr` mode: 92 tests pass and the 48 that need a token held in the browser are skipped. CI runs it against a fresh copy of the backend.

**Live app:** https://conduit-tanstack-start.netlify.app (on Netlify). Its API is hosted on Render's free plan: after a while without requests the API sleeps, and the first page can take up to a minute.

## Stack

- [TanStack Start](https://tanstack.com/start) (server rendering, server functions) + [TanStack Router](https://tanstack.com/router) with file-based, type-safe routes
- [TanStack Query](https://tanstack.com/query), with data fetched in route loaders and streamed from the server
- React 19, TypeScript, Vite
- Zod to validate server function input; `react-markdown` for article bodies (raw HTML is not rendered)
- Vitest + Testing Library, oxlint, Prettier
- Playwright, running the official RealWorld e2e suite
- GitHub Actions: lint, format, typecheck, build, unit tests and e2e on every push and pull request
- Deployed on [Netlify](https://www.netlify.com/) (server rendering in a Netlify Function)

## How it works

The browser never talks to the API and never sees the JWT. Pages call TanStack Start **server functions**, which run on the server, read the token from a cookie and call the API (a backend-for-frontend):

```
browser ──server fn──▶ TanStack Start server ──Authorization: Token──▶ RealWorld API
          (cookie)
```

- **Session:** an `httpOnly`, `Secure`, `SameSite=Lax` cookie (`__Host-` prefixed in production) holds the token and the user's name, email and image. Scripts on the page cannot read it, so an XSS bug cannot steal the token. The signed-in user is read from the cookie, with no API call.
- **CSRF:** server functions accept only same-origin requests.
- **Expired token:** when the API answers 401, the server drops the session cookie, so the user is signed out.
- **Rendering:** every page renders on the server, then hydrates. Article and profile pages wait for their data so they get a real title and a proper 404; article lists stream in.
- **Cache:** after a favorite or follow, every cached list, article and profile showing that item is updated in place.

## Features

All pages from the [RealWorld frontend spec](https://docs.realworld.show/specifications/frontend/routing/):

- Home: global feed, your feed, popular tags, tag feeds, pagination (`/?feed=following`, `/tag/:tag`, `?page=N`)
- Sign in and sign up, with the API's field errors
- Article: rendered markdown, follow the author, favorite, comments (add, delete your own); edit and delete for the author
- Editor: create and edit articles with tags
- Profile: the user's articles and favorites, follow and unfollow
- Settings: update image, username, bio, email and password; log out

## Getting started

Requires Node.js 22 or later.

```bash
npm install
npm run dev
```

The app runs on http://localhost:5173 and talks to the live API. To use another backend, such as [nestjs-realworld-api](https://github.com/deysan/nestjs-realworld-api) running locally, put its URL in `.env.local`:

```bash
API_URL=http://localhost:3000/api
```

## Scripts

| Script                            | What it does                                          |
| --------------------------------- | ----------------------------------------------------- |
| `npm run dev`                     | Dev server on http://localhost:5173                   |
| `npm run build`                   | Production build (with the Netlify output)            |
| `npm run preview`                 | Serves the production build                           |
| `npm test`                        | Unit tests (Vitest)                                   |
| `npm run e2e:specs`               | Downloads the official e2e suite into `e2e/specs`     |
| `npm run e2e`                     | Runs that suite against the production build          |
| `npm run lint`                    | oxlint                                                |
| `npm run format` / `format:check` | Prettier                                              |
| `npm run typecheck`               | TypeScript                                            |
| `npm run api:types`               | Regenerates API types from the backend's OpenAPI spec |

## End-to-end tests

CI runs the official suite against a fresh backend with an empty database. To run it locally, start [nestjs-realworld-api](https://github.com/deysan/nestjs-realworld-api) on port 3000, then:

```bash
npm run build
npm run e2e:specs
npm run e2e
```

`TEST_MODE=ssr` tells the suite that the browser holds no token and makes no API calls, so it skips its localStorage and request-interception tests. Set `API_BASE` to test against another API. Before the run, `e2e/global-setup.ts` creates the `johndoe` user and article that the suite's cross-user tests expect.

## Deploy

On Netlify, import the repository: `netlify.toml` sets the build. No environment variables are needed; set `API_URL` to use a backend other than the live one.

## License

[MIT](LICENSE)

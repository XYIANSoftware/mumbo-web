# Mumbo Web

[![CI](https://github.com/XYIANSoftware/mumbo-web/actions/workflows/ci.yml/badge.svg)](https://github.com/XYIANSoftware/mumbo-web/actions/workflows/ci.yml)

The official site for DJ Mumbo, live at **[mumbobeatz.com](https://mumbobeatz.com)**:
upcoming and past events, releases with streaming links, photo and video
highlights, and every social channel in one place.

![Home page](docs/screenshot-home.jpg)

Built and maintained by [XYIAN Software](https://github.com/XYIANSoftware).

## Stack

| Area      | Choice                                                         |
| --------- | -------------------------------------------------------------- |
| Framework | Next.js 16.5 (App Router), React 19.3, TypeScript 6.0          |
| UI        | PrimeReact 10, PrimeFlex, PrimeIcons, Tailwind CSS 4           |
| Motion    | Framer Motion 12                                               |
| Data      | Static JSON and constants for public pages; Supabase for admin |
| Tests     | Vitest + React Testing Library, Playwright                     |
| Hosting   | Netlify                                                        |
| Runtime   | Node 26 (`.nvmrc`), `engines.node >= 24`                       |

## Pages

| Route                 | What it shows                                              |
| --------------------- | ---------------------------------------------------------- |
| `/`                   | Hero, featured sections, stats                             |
| `/events`             | Upcoming and past events                                   |
| `/events/[eventName]` | Event detail                                               |
| `/music`              | Release catalog, Spotify and SoundCloud embeds             |
| `/highlights`         | Photo and video highlights (`/gallery` redirects here)     |
| `/socials`            | Link hub for every platform (`/links` redirects here)      |
| `/about`, `/contact`  | Bio and contact details                                    |
| `/merch`              | Merch                                                      |
| `/admin`              | Content dashboard, Supabase sign-in required               |

## Architecture

- **Public pages are static.** Events, links, music and highlights come from
  `src/data/*.json` and `src/constants/`, so the public site builds and runs
  with no database and no environment variables.
- **Admin is optional.** `/admin` and `/api/admin/*` use Supabase Auth and
  Supabase tables/storage. Without Supabase env vars the admin area redirects
  to the login page and the public site is unaffected.
- **Admin authorization** lives in `src/lib/admin-auth.ts`: the session is
  verified with Supabase (`getUser()`), then the user's email is compared with
  `ADMIN_EMAIL`.
- `src/proxy.ts` refreshes the Supabase session cookie when Supabase is
  configured.

```
src/
  app/          routes, layouts, API route handlers
  components/   UI by feature (home, events, music, highlights, links, admin)
  constants/    site content and navigation
  data/         static JSON content
  lib/          Supabase config, admin auth, metadata and data helpers
  utils/        Supabase server and browser clients
e2e/            Playwright smoke tests
supabase/       local Supabase config and SQL migrations
scripts/        one-off Supabase seed and image migration scripts
```

## Getting started

```bash
nvm use          # Node 26, from .nvmrc
npm ci
npm run dev      # http://localhost:3000
```

No environment variables are needed for the public site.

### Environment variables

Only needed for the admin area. Copy `.env.example` to `.env.local` and fill
it in. Never commit real values.

| Variable                        | Used by                           | Notes                                       |
| ------------------------------- | --------------------------------- | ------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | App                               | Supabase project URL                        |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | App                               | Supabase anon (public) key                  |
| `ADMIN_EMAIL`                   | Server                            | The one account allowed into `/admin`       |
| `SUPABASE_SERVICE_ROLE_KEY`     | `scripts/migrate-images.ts` only  | Never set this in Netlify or expose it      |

## Scripts

| Command             | What it does                                         |
| ------------------- | ---------------------------------------------------- |
| `npm run dev`       | Development server                                   |
| `npm run build`     | Production build                                     |
| `npm run start`     | Serve the production build                           |
| `npm run lint`      | ESLint                                               |
| `npm run typecheck` | `tsc --noEmit`                                       |
| `npm test`          | Vitest unit and component tests                      |
| `npm run test:e2e`  | Playwright smoke tests against the production build  |

The first Playwright run needs a browser: `npx playwright install chromium`.

## Tests and CI

- **Unit and component tests** sit next to the code as `*.test.ts(x)`.
  Supabase is mocked; no keys are needed.
- **Smoke tests** in `e2e/` build the site (with no Supabase env in CI) and check on
  desktop and mobile that every public route renders without site errors, the
  navigation works, legacy routes redirect and `/admin` requires sign-in.
  Third-party embeds are blocked so the run does not depend on the network.
- **GitHub Actions** (`.github/workflows/ci.yml`) runs lint, typecheck, unit
  tests, build and the smoke tests on every pull request.
- **Dependabot** opens weekly grouped dependency updates.

## Deployment

| Branch        | Role                                                          |
| ------------- | ------------------------------------------------------------- |
| `development` | Default branch. Pull requests target it; Netlify branch deploy |
| `production`  | Netlify production branch; publishes to mumbobeatz.com        |

1. Work on a feature branch and open a pull request against `development`.
   CI runs and Netlify builds a deploy preview.
2. To release, open a pull request from `development` into `production`.
   Merging it publishes the site.

Netlify builds with the Node version in `netlify.toml`.

## Ownership

This is a client site. The code is public for reference; the name, logo,
photos, music and other brand assets belong to DJ Mumbo and may not be reused.
All rights reserved.

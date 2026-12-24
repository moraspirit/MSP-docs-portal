# MoraSpirit Docs Portal

Internal documentation portal for MoraSpirit, deployed at [docs.moraspirit.com](https://docs.moraspirit.com).

Access is restricted to **active members of the GitHub org `moraspirit`** — members sign in with GitHub and the app verifies org membership. There is no database, admin dashboard, or CMS; docs are MDX files rendered by Nextra.

## Document a new app (start here)

After cloning, you do **not** need credentials, `.env.local`, or a GitHub OAuth app to write docs.

```bash
git clone git@github.com:moraspirit/MSP-docs-portal.git
cd MSP-docs-portal
npm ci
npm run dev:local
```

Open [http://localhost:3000](http://localhost:3000) — sign-in is disabled in local preview mode.

Now create your app's docs from the **13-section template** (`templates/app-docs/index.mdx`):

```bash
npm run new-app -- <slug>
```

`<slug>` is the URL segment (lowercase, hyphens only, e.g. `billing-api`). This creates `content/docs/<slug>/index.mdx`, writes `content/docs/<slug>/_meta.ts`, and registers the app in the sidebar and on the `/docs` dashboard.

Edit `content/docs/<slug>/index.mdx` and fill in the 13 sections (Application Overview, Project Information, System Architecture, Technology Stack, Project Structure, Database, API, Development Environment Setup, Deployment & Infrastructure, Authentication & Security, Maintenance & Troubleshooting, Future Development & Handover, References & Resources). `[PLACEHOLDER]` text is only a prompt: **replace or remove it**. If a section does not apply to your app (no database, no public API, no Figma files), leave it empty or delete it — nothing checks for leftover placeholders. Never put real passwords, API secrets, private keys, or access tokens in docs.

Adjust the tile's `description`, `color`, `tileColor`, `textColor`, or `icon` in `lib/apps.ts` if needed.

Before opening a PR:

```bash
npm run check-links
npm run lint
npm run build
```

Open the PR into `dev` (never push to `main` or `dev` directly). For the full writing and publishing guide, see [Docs Portal](content/docs/docs-portal/index.mdx) once the portal is running at `/docs/docs-portal`.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, TypeScript strict)
- [Nextra 4](https://nextra.site) with `nextra-theme-docs`
- [Auth.js v5](https://authjs.dev) (`next-auth@5`), GitHub provider
- [Pagefind](https://pagefind.app) for search

## Running locally

Install dependencies first:

```bash
npm ci
```

### Writers (no credentials needed)

Use local preview mode to write and preview MDX without a GitHub OAuth app,
org membership, or `.env.local`:

```bash
npm run dev:local
```

The portal runs at [http://localhost:3000](http://localhost:3000) with sign-in
disabled and a blue banner at the top. A throwaway `AUTH_SECRET` is generated
in memory for this dev process only — nothing is written to disk or shared.
This bypass is active **only** when `NODE_ENV !== 'production'` and
`LOCAL_PREVIEW=1`; production builds always require org membership.

Edit files under `content/`, then check your links before opening a PR:

```bash
npm run check-links
npm run lint
```

### Maintainers (auth-enabled local dev)

To exercise the real GitHub sign-in flow locally:

1. Copy the example env file and fill in real values:

   ```bash
   cp .env.example .env.local
   ```

   See [.env.example](.env.example) for the required variables. You'll need a GitHub OAuth app and an `AUTH_SECRET` (generate one with `npx auth secret`).

2. Start the dev server:

   ```bash
   npm run dev
   ```

   The portal runs at [http://localhost:3000](http://localhost:3000).

To test sign-in without real GitHub credentials, run `npm run test:e2e` — it
starts a local mock GitHub server and generates a throwaway secret.

## Scripts

- `npm run dev` — start the development server (real GitHub auth)
- `npm run dev:local` — start local preview mode (no credentials)
- `npm run new-app -- <slug>` — scaffold a new app's 13-section docs from the template
- `npm run check-links` — verify absolute internal links in MDX
- `npm run lint` — ESLint
- `npm run build` — check links, production build, Pagefind search index
- `npm run test:e2e:install` — install Playwright's Chromium (one-time)
- `npm run test:e2e` — run the auth/search/404 Playwright suite against a mock GitHub server

# MoraSpirit Docs Portal

Internal documentation portal for MoraSpirit, deployed at [docs.moraspirit.com](https://docs.moraspirit.com).

Access is restricted to **active members of the GitHub org `moraspirit`** — members sign in with GitHub and the app verifies org membership. There is no database, admin dashboard, or CMS; docs are MDX files rendered by Nextra.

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

- `npm run dev` — start the development server
- `npm run build` — production build
- `npm run lint` — lint the codebase

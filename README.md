# MoraSpirit Docs Portal

Internal documentation portal for MoraSpirit, deployed at [docs.moraspirit.com](https://docs.moraspirit.com).

Access is restricted to **active members of the GitHub org `moraspirit`** — members sign in with GitHub and the app verifies org membership. There is no database, admin dashboard, or CMS; docs are MDX files rendered by Nextra.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, TypeScript strict)
- [Nextra 4](https://nextra.site) with `nextra-theme-docs`
- [Auth.js v5](https://authjs.dev) (`next-auth@5`), GitHub provider
- [Pagefind](https://pagefind.app) for search

## Running locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example env file and fill in real values:

   ```bash
   cp .env.example .env.local
   ```

   See [.env.example](.env.example) for the required variables. You'll need a GitHub OAuth app and an `AUTH_SECRET` (generate one with `npx auth secret`).

3. Start the dev server:

   ```bash
   npm run dev
   ```

   The portal runs at [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start the development server
- `npm run build` — production build
- `npm run lint` — lint the codebase

# MoraSpirit Docs Portal

Internal documentation portal for MoraSpirit. Private repo: `moraspirit/MSP-docs-portal`. Production: `docs.moraspirit.com`.

## Stack

- **Next.js 16** — App Router, TypeScript in `strict` mode.
- **Nextra 4** with `nextra-theme-docs`.
- **Auth.js v5** (`next-auth@5`) — GitHub provider.
- **Pagefind** — static search index.
- **Styling**: Tailwind CSS v4 utilities with tokens in `app/globals.css` (`@theme`), plus `components/dashboard.module.css` for `/docs/all` and `AppHeader`, and minor inline styles.
- **npm** — package manager.
- No database, no admin dashboard, no CMS.

## Documenting a new app

See the "Document a new app (start here)" quickstart in `README.md`. After
`npm ci`, run `npm run dev:local` to preview without credentials, then
`npm run new-app -- <slug>` to scaffold the 13-section template at
`content/docs/<slug>/index.mdx`. `[PLACEHOLDER]` prompts are optional guidance —
sections can be left empty or removed.

## Access control

- Only **active members of the GitHub org `moraspirit`** can read anything.
- No per-page permissions. No email allowlists. Org membership is the entire access model.

## Git

- I am the only author. **NEVER** add `Co-Authored-By` trailers, "Generated with Claude Code" lines, or any AI attribution to commits or PR descriptions.
- Commit messages follow **Conventional Commits**: `feat:`, `fix:`, `docs:`, `chore:`.
- **Never push to `main`.** Work on a branch per phase. I review the Vercel preview and merge myself.

## Secrets

- Never create, print, or commit secrets.
- `.env.local` is gitignored and holds real values.
- `.env.example` lists variable **names only** — no values.

## Definition of done

Before claiming a task is done:

1. Run `npm run build`.
2. Run `npm run lint`.
3. Report any failures.

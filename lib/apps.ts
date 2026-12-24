/**
 * The app registry, mirroring content/docs/<slug>/. One entry per documented
 * app, in sidebar order. Drives the dashboard tiles and the 404 page's
 * "Maybe you meant" suggestions. Descriptions summarise what each app's docs
 * cover (not invented product claims).
 *
 * - `color` is the semantic name (used by the 404 dots and the ui AppIcon).
 * - `tileColor` is the hex tile background for the dashboard's AppIcon.
 * - `textColor` is a darker hex for coloured text on white (contrast >= 4.5:1).
 */
export type AppColor = 'accent' | 'coral' | 'mint'

export type AppPage = {
  slug: string
  title: string
  href: string
}

export type AppInfo = {
  slug: string
  name: string
  description: string
  color: AppColor
  tileColor: string
  textColor: string
  icon: string
  pages: AppPage[]
}

export type FlatPage = {
  href: string
  title: string
  appName: string
  color: AppColor
}

export const APPS: AppInfo[] = [
  {
    slug: 'moraspirit-web',
    name: 'MoraSpirit Web',
    description: 'The main MoraSpirit web app — setup and deployment guides.',
    color: 'accent',
    tileColor: '#2b47e8',
    textColor: '#2338c9',
    icon: 'W',
    pages: [{ slug: 'index', title: 'Documentation', href: '/docs/moraspirit-web' }]
  },
  {
    slug: 'finix',
    name: 'Finix',
    description: 'Overview and API reference for the Finix service.',
    color: 'mint',
    tileColor: '#12b886',
    textColor: '#0c7a59',
    icon: 'F',
    pages: [{ slug: 'index', title: 'Documentation', href: '/docs/finix' }]
  },
  {
    slug: 'docs-portal',
    name: 'Docs Portal',
    description: 'How to write and publish docs on this portal.',
    color: 'coral',
    tileColor: '#7a5be0',
    textColor: '#5b3ec4',
    icon: 'D',
    pages: [{ slug: 'index', title: 'Documentation', href: '/docs/docs-portal' }]
  },
  {
    slug: 'msp-main-architecture',
    name: 'Msp Main Architecture',
    description: '[PLACEHOLDER] one-line description of Msp Main Architecture.',
    color: 'accent',
    tileColor: '#2b47e8',
    textColor: '#2338c9',
    icon: 'M',
    pages: [{ slug: 'index', title: 'Documentation', href: '/docs/msp-main-architecture' }]
  }
]

/** The first (landing) page of an app. */
export function firstPage(app: AppInfo): AppPage {
  return app.pages[0]
}

/** The docs portal guide — used by the "Add an app" card. */
export const WRITER_GUIDE_HREF = '/docs/docs-portal'

/** Every doc page as a flat list. */
export function allPages(): FlatPage[] {
  return APPS.flatMap((app) =>
    app.pages.map((p) => ({
      href: p.href,
      title: p.title,
      appName: app.name,
      color: app.color
    }))
  )
}

/** Levenshtein distance between two strings. */
function distance(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (m === 0) return n
  if (n === 0) return m
  let prev = Array.from({ length: n + 1 }, (_, i) => i)
  for (let i = 1; i <= m; i++) {
    const curr = [i]
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    prev = curr
  }
  return prev[n]
}

/**
 * The `n` pages whose slug/href is most similar to an attempted path — a simple
 * slug-similarity guess for the 404 page's "Maybe you meant" list.
 */
export function closestPages(attemptedPath: string, n = 2): FlatPage[] {
  const segs = attemptedPath.split('/').filter(Boolean)
  const needle = (segs[segs.length - 1] ?? '').toLowerCase()
  const full = attemptedPath.toLowerCase()

  return allPages()
    .map((page) => {
      const pageSlug = (page.href.split('/').pop() ?? '').toLowerCase()
      const bySlug = distance(needle, pageSlug)
      const byPath = distance(full, page.href.toLowerCase())
      return { page, score: Math.min(bySlug, byPath) }
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, n)
    .map((r) => r.page)
}

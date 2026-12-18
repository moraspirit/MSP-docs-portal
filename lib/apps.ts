/**
 * The documented apps, mirroring content/docs/<slug>/. Used by the 404 page to
 * suggest the closest real pages.
 */
export type AppColor = 'accent' | 'coral' | 'mint'

export type AppInfo = {
  slug: string
  name: string
  color: AppColor
  icon: string
  pages: { slug: string; title: string }[]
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
    color: 'accent',
    icon: 'W',
    pages: [
      { slug: 'intro', title: 'Introduction' },
      { slug: 'setup', title: 'Setup' },
      { slug: 'deploy', title: 'Deploy' }
    ]
  },
  {
    slug: 'finix',
    name: 'Finix',
    color: 'mint',
    icon: 'F',
    pages: [
      { slug: 'intro', title: 'Introduction' },
      { slug: 'api', title: 'API' }
    ]
  },
  {
    slug: 'docs-portal',
    name: 'Docs Portal',
    color: 'coral',
    icon: 'D',
    pages: [{ slug: 'writer-guide', title: "Writer's Guide" }]
  }
]

/** Every doc page as a flat list. */
export function allPages(): FlatPage[] {
  return APPS.flatMap((app) =>
    app.pages.map((p) => ({
      href: `/docs/${app.slug}/${p.slug}`,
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

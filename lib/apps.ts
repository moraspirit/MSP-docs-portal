/**
 * The app registry that drives the dashboard. One entry per documented app,
 * in sidebar order. Descriptions summarise what each app's docs cover (not
 * invented product claims). Pages mirror content/docs/<slug>/.
 *
 * `color` is the app's tile colour; `textColor` is a darker variant used for
 * text on white so it stays readable (contrast >= 4.5:1).
 */
export type AppPage = {
  slug: string
  title: string
  href: string
}

export type AppInfo = {
  slug: string
  name: string
  description: string
  /** Tile / accent colour. */
  color: string
  /** Darker variant for coloured text on a white background. */
  textColor: string
  /** Single-letter mark shown in the AppIcon. */
  icon: string
  pages: AppPage[]
}

function pages(appSlug: string, entries: [string, string][]): AppPage[] {
  return entries.map(([slug, title]) => ({
    slug,
    title,
    href: `/docs/${appSlug}/${slug}`
  }))
}

export const APPS: AppInfo[] = [
  {
    slug: 'moraspirit-web',
    name: 'MoraSpirit Web',
    description: 'The main MoraSpirit web app — setup and deployment guides.',
    color: '#2b47e8',
    textColor: '#2338c9',
    icon: 'W',
    pages: pages('moraspirit-web', [
      ['intro', 'Introduction'],
      ['setup', 'Setup'],
      ['deploy', 'Deploy']
    ])
  },
  {
    slug: 'finix',
    name: 'Finix',
    description: 'Overview and API reference for the Finix service.',
    color: '#12b886',
    textColor: '#0c7a59',
    icon: 'F',
    pages: pages('finix', [
      ['intro', 'Introduction'],
      ['api', 'API']
    ])
  },
  {
    slug: 'docs-portal',
    name: 'Docs Portal',
    description: 'How to write and publish docs on this portal.',
    color: '#7a5be0',
    textColor: '#5b3ec4',
    icon: 'D',
    pages: pages('docs-portal', [['writer-guide', "Writer's Guide"]])
  }
]

/** The first (landing) page of an app. */
export function firstPage(app: AppInfo): AppPage {
  return app.pages[0]
}

/** The writer guide — used by the "Add an app" and "Start here" cards. */
export const WRITER_GUIDE_HREF = '/docs/docs-portal/writer-guide'

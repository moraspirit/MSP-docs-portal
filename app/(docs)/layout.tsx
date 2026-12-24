import type { ReactNode } from 'react'
import { Footer, Layout, Navbar } from 'nextra-theme-docs'
import { getPageMap } from 'nextra/page-map'
import { Logo } from '../logo'
import { UserMenu } from '@/components/user-menu'
import { LastVisitTracker } from '@/components/last-visit-tracker'
import 'nextra-theme-docs/style.css'

export default async function DocsLayout({
  children
}: {
  children: ReactNode
}) {
  const pageMap = await getPageMap()
  const localPreview =
    process.env.NODE_ENV !== 'production' && process.env.LOCAL_PREVIEW === '1'
  const navbar = (
    <Navbar logo={<Logo />}>{localPreview ? null : <UserMenu />}</Navbar>
  )
  const footer = <Footer>© {new Date().getFullYear()} MoraSpirit</Footer>

  return (
    <Layout
      navbar={navbar}
      pageMap={pageMap}
      docsRepositoryBase="https://github.com/moraspirit/MSP-docs-portal/tree/main"
      editLink="Edit this page on GitHub"
      footer={footer}
      sidebar={{ defaultMenuCollapseLevel: 1 }}
    >
      <LastVisitTracker />
      {localPreview && (
        <div
          style={{
            background: '#2F5BEA',
            color: '#fff',
            padding: '0.4rem 1rem',
            fontSize: '0.8125rem',
            textAlign: 'center'
          }}
        >
          Local preview mode — sign-in is disabled. Only active on this dev
          server, never in production.
        </div>
      )}
      {children}
    </Layout>
  )
}

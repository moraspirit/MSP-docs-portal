import type { ReactNode } from 'react'
import { Footer, Layout, Navbar } from 'nextra-theme-docs'
import { Head } from 'nextra/components'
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
  const navbar = (
    <Navbar logo={<Logo />}>
      <UserMenu />
    </Navbar>
  )
  const footer = <Footer>© {new Date().getFullYear()} MoraSpirit</Footer>

  return (
    <>
      <Head />
      <LastVisitTracker />
      <Layout
        navbar={navbar}
        pageMap={pageMap}
        docsRepositoryBase="https://github.com/moraspirit/MSP-docs-portal/tree/main"
        editLink="Edit this page on GitHub"
        footer={footer}
        sidebar={{ defaultMenuCollapseLevel: 1 }}
      >
        {children}
      </Layout>
    </>
  )
}

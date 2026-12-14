import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Footer, Layout, Navbar } from 'nextra-theme-docs'
import { Head } from 'nextra/components'
import { getPageMap } from 'nextra/page-map'
import { Inter, Space_Grotesk } from 'next/font/google'
import { Logo } from './logo'
import 'nextra-theme-docs/style.css'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk'
})

export const metadata: Metadata = {
  title: {
    default: 'MoraSpirit Docs',
    template: '%s – MoraSpirit Docs'
  },
  description: 'Internal documentation for MoraSpirit.'
}

const navbar = <Navbar logo={<Logo />} />
const footer = <Footer>© {new Date().getFullYear()} MoraSpirit</Footer>

export default async function RootLayout({
  children
}: {
  children: ReactNode
}) {
  const pageMap = await getPageMap()
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable}`}
    >
      <Head />
      <body>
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
      </body>
    </html>
  )
}

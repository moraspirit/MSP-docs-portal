import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Head } from 'nextra/components'
import { fontVariables } from '@/lib/fonts'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'MoraSpirit Docs',
    template: '%s – MoraSpirit Docs'
  },
  description: 'Internal documentation for MoraSpirit.',
  // Private internal docs — never index, even if a URL leaks.
  robots: { index: false, follow: false }
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={fontVariables}
    >
      <Head />
      <body>{children}</body>
    </html>
  )
}

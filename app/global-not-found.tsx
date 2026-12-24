import type { Metadata } from 'next'
import Link from 'next/link'
import { Inter, Space_Grotesk } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk'
})

export const metadata: Metadata = {
  title: '404 – Page Not Found – MoraSpirit Docs',
  description: 'The page you are looking for does not exist.'
}

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          textAlign: 'center',
          padding: '2rem',
          fontFamily: 'var(--font-inter), system-ui, sans-serif'
        }}
      >
        <span
          aria-hidden
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 48,
            height: 48,
            borderRadius: 12,
            background: '#2F5BEA',
            color: '#fff',
            fontFamily: 'var(--font-space-grotesk), sans-serif',
            fontSize: 28,
            fontWeight: 700
          }}
        >
          M
        </span>
        <h1
          style={{
            fontFamily: 'var(--font-space-grotesk), sans-serif',
            fontSize: '2.5rem',
            fontWeight: 700,
            margin: 0
          }}
        >
          <span style={{ color: '#2F5BEA' }}>404</span> — page not found
        </h1>
        <p style={{ opacity: 0.7, margin: 0 }}>
          The page you are looking for doesn’t exist or may have been moved.
        </p>
        <Link
          href="/"
          style={{
            marginTop: '0.5rem',
            color: '#2F5BEA',
            fontWeight: 600,
            textDecoration: 'underline'
          }}
        >
          Back to the docs home
        </Link>
      </body>
    </html>
  )
}

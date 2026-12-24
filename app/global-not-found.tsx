import type { Metadata } from 'next'
import './globals.css'
import { fontVariables } from '@/lib/fonts'
import { AuthSplitLayout } from '@/components/auth/auth-split-layout'
import { AuthTag } from '@/components/auth/auth-tag'
import { NotFoundSuggestions } from '@/components/auth/not-found-suggestions'
import { ButtonLink } from '@/components/ui/button'
import { SearchIcon } from '@/components/ui/icons'

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'The page you are looking for does not exist.',
  robots: { index: false, follow: false }
}

// Rendered for every unmatched route. Uses `global-not-found` (its own <html>)
// because Nextra's async root layout can't prerender a layout-scoped not-found.
export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr" className={fontVariables}>
      <body>
        <AuthSplitLayout
          pill={{ dot: 'mint', text: 'docs.moraspirit.com · private' }}
          bottomLeft={
            <>
              <AuthTag />
              <div className="mt-5 font-mono text-[120px] font-semibold leading-none">
                404
              </div>
              <p className="mt-3 text-sm text-[#DCE3FF]">
                This page isn&apos;t in the docs.
              </p>
            </>
          }
          card={
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-[26px] font-semibold text-ink">
                  Page not found
                </h1>
                <p className="mt-2 text-sm text-muted">
                  It may have been moved or renamed. Try one of these, or search.
                </p>
              </div>

              <NotFoundSuggestions />

              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink
                  href="/docs"
                  variant="primary"
                  className="w-full"
                  leftIcon={<SearchIcon />}
                >
                  Search docs
                </ButtonLink>
                <ButtonLink href="/docs" variant="outline" className="w-full">
                  Back to dashboard
                </ButtonLink>
              </div>
            </div>
          }
        />
      </body>
    </html>
  )
}

'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Records the last doc page the user viewed so the dashboard's "Continue"
 * button can send them back to it. Mounted in the docs layout; renders nothing.
 *
 * Only real doc pages (/docs/<app>/<page>) are saved — not the dashboard or an
 * app root. All storage access is wrapped in try/catch (private mode, blocked
 * storage, etc. must never break navigation).
 */
export const LAST_VISIT_KEY = 'ms-docs:last'

export function LastVisitTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname) return
    const segments = pathname.split('/').filter(Boolean)
    if (segments.length < 3 || segments[0] !== 'docs') return

    // Prefer the real page title; fall back to the last path segment.
    const stripped = document.title
      .replace(/\s*[–-]\s*MoraSpirit Docs\s*$/, '')
      .trim()
    const title = stripped || segments[segments.length - 1]

    try {
      localStorage.setItem(
        LAST_VISIT_KEY,
        JSON.stringify({ path: pathname, title })
      )
    } catch {
      // Ignore — storage may be unavailable; it's only a convenience.
    }
  }, [pathname])

  return null
}

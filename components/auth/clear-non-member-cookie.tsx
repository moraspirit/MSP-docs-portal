'use client'

import { useEffect } from 'react'

// Cookie name kept in sync with lib/non-member-cookie.ts (NM_COOKIE). Inlined
// here because that module imports node:crypto and can't ship to the client.
const NM_COOKIE = 'ms_nm'

/**
 * Clears the short-lived non-member handle cookie after the page has shown it,
 * so a refresh won't greet a stale handle. Renders nothing.
 */
export function ClearNonMemberCookie() {
  useEffect(() => {
    try {
      document.cookie = `${NM_COOKIE}=; Max-Age=0; path=/`
    } catch {
      // Ignore — the cookie expires on its own shortly anyway.
    }
  }, [])
  return null
}

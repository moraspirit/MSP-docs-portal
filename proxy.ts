import {
  NextResponse,
  type NextFetchEvent,
  type NextMiddleware,
  type NextRequest
} from 'next/server'
import type { NextAuthRequest } from 'next-auth'
import { auth } from './auth'

// Next.js 16 proxy (the renamed `middleware`). Runs on the Node.js runtime by
// default, so Auth.js and its membership `fetch` work here directly.
//
// Access model: EVERY path requires an active-member session. The only public
// paths are the ones below, each justified in a comment. The catch-all matcher
// at the bottom lets proxy see /docs, /img/*, /_pagefind/*, RSC and _next/data
// requests — i.e. everything that could leak doc content.
const gated = auth((req: NextAuthRequest) => {
  const { nextUrl } = req
  const { pathname, search } = nextUrl
  const session = req.auth

  // ── Public: Auth.js endpoints ────────────────────────────────────────────
  // OAuth start/callback, sign-out, CSRF, session — must work while logged out,
  // otherwise sign-in itself can never complete.
  if (pathname.startsWith('/api/auth')) {
    return NextResponse.next()
  }

  // ── Public: the two user-facing pages that a logged-out visitor must reach ─
  // /login       — the sign-in screen.
  // /not-member  — shown to authenticated-but-not-a-member users; has no docs.
  if (pathname === '/login' || pathname === '/not-member') {
    return NextResponse.next()
  }

  // ── Public: the auth-page hero photo ─────────────────────────────────────
  // The login/not-member/404 background must load for logged-out visitors, and
  // the image optimizer fetches the source without the viewer's cookie. It's a
  // decorative photo, not documentation, so serving it unauthenticated is safe.
  if (pathname === '/login/hero.webp') {
    return NextResponse.next()
  }

  // ── Everything else is protected ──────────────────────────────────────────
  // No session at all → send to the sign-in screen and remember where they were
  // headed so we can return them there afterwards.
  if (!session?.user) {
    const loginUrl = new URL('/login', nextUrl)
    loginUrl.searchParams.set('callbackUrl', pathname + search)
    return NextResponse.redirect(loginUrl)
  }

  // Authenticated, but the hourly re-check found they're no longer an active
  // member. Keep the session (so /not-member can greet them by handle) but let
  // them see nothing except that page.
  if (session.membership !== 'active') {
    const notMemberUrl = new URL('/not-member', nextUrl)
    notMemberUrl.searchParams.set('reason', 'removed')
    return NextResponse.redirect(notMemberUrl)
  }

  // Active member → allow through.
  return NextResponse.next()
}) as unknown as NextMiddleware

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (
    process.env.NODE_ENV !== 'production' &&
    process.env.LOCAL_PREVIEW === '1'
  ) {
    return NextResponse.next()
  }
  return gated(req, event)
}

export const config = {
  matcher: [
    /*
     * Run on every request path EXCEPT the few that must stay public and
     * contain no documentation content:
     *   - _next/static — JS/CSS/font chunks the /login page itself needs to
     *                    render (gating these would break the sign-in screen).
     *   - _next/image  — the image optimizer endpoint (unused, excluded so it
     *                    can never block a request).
     *   - favicon.ico  — browser chrome icon; not sensitive.
     *   - robots.txt   — must be reachable by crawlers so they see "disallow".
     *
     * NOTE: /img/*, /_pagefind/*, /_next/data and RSC requests are intentionally
     * NOT excluded here — they carry doc content and MUST be authenticated.
     * (Next also forces /_next/data through proxy regardless, by design.)
     */
    '/((?!_next/static|_next/image|favicon.ico|robots.txt).*)'
  ]
}

import nextra from 'nextra'

const withNextra = nextra({
  // Show the copy button on every code block without needing a `copy` meta flag.
  defaultShowCopyCode: true,
  // Nextra builds the search index with Pagefind (run via the postbuild script).
  search: {
    codeblocks: false
  }
})

// Security headers applied to every response (including static assets, which
// proxy.ts does not run on). This is an internal, auth-gated site, so we lock
// down indexing, framing, and referrer leakage everywhere.
const securityHeaders = [
  // Don't index/follow anywhere — defense in depth alongside robots.txt.
  { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
  // Force HTTPS for 2 years (production is https://docs.moraspirit.com).
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  // Never allow the docs to be framed (clickjacking protection).
  { key: 'X-Frame-Options', value: 'DENY' },
  // Don't leak doc paths to other origins.
  { key: 'Referrer-Policy', value: 'same-origin' }
]

export default withNextra({
  reactStrictMode: true,
  experimental: {
    // Serve a fully custom 404 for unmatched routes. Required because Nextra's
    // async root Layout can't prerender Next's layout-scoped not-found page.
    globalNotFound: true
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  async redirects() {
    // The dashboard at /docs is the home of the portal, so the bare root sends
    // people there. Combined with the auth gate this also makes /docs the
    // landing page after signing in from the root. Temporary (307) so it isn't
    // cached hard while the portal is still taking shape.
    return [{ source: '/', destination: '/docs', permanent: false }]
  }
})

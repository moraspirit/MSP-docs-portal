import nextra from 'nextra'

const withNextra = nextra({
  // Show the copy button on every code block without needing a `copy` meta flag.
  defaultShowCopyCode: true,
  // Nextra builds the search index with Pagefind (run via the postbuild script).
  search: {
    codeblocks: false
  }
})

export default withNextra({
  reactStrictMode: true,
  experimental: {
    // Serve a fully custom 404 for unmatched routes. Required because Nextra's
    // async root Layout can't prerender Next's layout-scoped not-found page.
    globalNotFound: true
  }
})

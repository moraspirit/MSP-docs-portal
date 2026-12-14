import NextAuth from 'next-auth'
import GitHub from 'next-auth/providers/github'

/**
 * The only access rule: the signed-in GitHub user must be an *active* member of
 * this org. Nothing else (no per-page rules, no email allowlist).
 */
const ALLOWED_ORG = process.env.ALLOWED_ORG ?? 'moraspirit'

/** Re-verify org membership at most once per hour per session. */
const MEMBERSHIP_TTL_MS = 60 * 60 * 1000

type MembershipState = 'active' | 'pending' | 'none'

/**
 * Ask GitHub whether the token's owner is a member of ALLOWED_ORG.
 * Uses the user's own token (needs the `read:org` scope).
 *
 * - 200 + state "active"  -> active member
 * - 200 + state "pending" -> invited but not yet joined
 * - 404 or anything else  -> treat as no access (fail closed)
 */
async function fetchMembershipState(accessToken: string): Promise<MembershipState> {
  let res: Response
  try {
    res = await fetch(
      `https://api.github.com/user/memberships/orgs/${ALLOWED_ORG}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'moraspirit-docs-portal'
        },
        // Membership can change at any time; never cache the answer.
        cache: 'no-store'
      }
    )
  } catch {
    // Network error -> fail closed.
    return 'none'
  }

  if (res.status === 200) {
    const data = (await res.json()) as { state?: string }
    if (data.state === 'active') return 'active'
    if (data.state === 'pending') return 'pending'
    return 'none'
  }

  // 404 (not a member) or any other status -> no access.
  return 'none'
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Env is also read automatically (AUTH_SECRET, AUTH_GITHUB_ID/SECRET, AUTH_URL),
  // but AUTH_URL being set lets this run behind a known host without Vercel.
  trustHost: true,
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
      // read:user -> profile (login, avatar); read:org -> membership check.
      authorization: { params: { scope: 'read:user read:org' } }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60 // 7 days
  },
  // The session JWT is encrypted (JWE) with AUTH_SECRET by default, so the
  // GitHub access token we store in it is encrypted at rest in the cookie and
  // is never sent to the browser (we don't copy it into the session object).
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        // Secure in production (docs.moraspirit.com is HTTPS). Left off for
        // local http://localhost dev, where browsers reject Secure cookies.
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60
      }
    }
  },
  pages: {
    signIn: '/login'
  },
  callbacks: {
    /**
     * Gate sign-in on org membership. Returning a URL string redirects the user
     * WITHOUT creating a session, so non-members never get an authenticated
     * cookie. We pass their handle along so /not-member can greet them.
     */
    async signIn({ account, profile }) {
      const accessToken = account?.access_token
      if (!accessToken) return '/not-member?reason=not'

      const state = await fetchMembershipState(accessToken)
      const login = encodeURIComponent((profile?.login as string | undefined) ?? '')

      if (state === 'active') return true
      if (state === 'pending') return `/not-member?reason=pending&login=${login}`
      return `/not-member?reason=not&login=${login}`
    },

    /**
     * Runs on sign-in and on every session read (including inside proxy.ts).
     * On sign-in we stash the token + profile; afterwards we re-check membership
     * once an hour and flag the session "removed" if the user is no longer active.
     */
    async jwt({ token, account, profile }) {
      // Initial sign-in: membership was just verified in `signIn`.
      if (account && profile) {
        token.accessToken = account.access_token
        token.login = profile.login as string
        token.avatar = profile.avatar_url as string
        token.membership = 'active'
        token.lastChecked = Date.now()
        return token
      }

      // Hourly re-check for existing sessions.
      const age = Date.now() - (token.lastChecked ?? 0)
      if (token.accessToken && age > MEMBERSHIP_TTL_MS) {
        const state = await fetchMembershipState(token.accessToken)
        token.lastChecked = Date.now()
        // Anything other than active (left/removed/pending) revokes doc access.
        token.membership = state === 'active' ? 'active' : 'removed'
      }

      return token
    },

    /**
     * Shape the session exposed to server components. We surface the handle,
     * avatar, and membership flag — but deliberately NOT the access token.
     */
    async session({ session, token }) {
      session.membership = token.membership
      if (session.user) {
        session.user.login = token.login
        session.user.avatar = token.avatar
      }
      return session
    }
  }
})

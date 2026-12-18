import NextAuth from 'next-auth'
import GitHub from 'next-auth/providers/github'
import { cookies } from 'next/headers'
import { NM_COOKIE, NM_MAX_AGE, signNonMember } from '@/lib/non-member-cookie'

/**
 * The only access rule: the signed-in GitHub user must be an *active* member of
 * this org. Nothing else (no per-page rules, no email allowlist).
 * Exported so the UI can show the org name without hard-coding it.
 */
export const ALLOWED_ORG = process.env.ALLOWED_ORG ?? 'moraspirit'

/** Whether the session cookie is marked Secure (mirrors the cookie config). */
const SECURE_COOKIES =
  process.env.NODE_ENV === 'production' && process.env.E2E_TEST_MODE !== '1'

/**
 * Stash a refused visitor's GitHub handle in a short-lived, signed cookie so
 * /not-member can greet them. No session is created — this is just a handle.
 */
async function setNonMemberCookie(login: string): Promise<void> {
  if (!login) return
  try {
    const store = await cookies()
    // Not httpOnly so the /not-member page can clear it client-side after
    // showing the handle once. It's only a signed (tamper-proof) username, and
    // short-lived — not a credential.
    store.set(NM_COOKIE, signNonMember(login), {
      httpOnly: false,
      sameSite: 'lax',
      path: '/',
      secure: SECURE_COOKIES,
      maxAge: NM_MAX_AGE
    })
  } catch {
    // Setting cookies isn't available in every context; the handle is optional.
  }
}

/** Re-verify org membership at most once per hour per session. */
const MEMBERSHIP_TTL_MS = 60 * 60 * 1000

/**
 * GitHub endpoints. In production these resolve to real GitHub. End-to-end
 * tests set GITHUB_ENTERPRISE_BASE_URL to a local mock so that NO request ever
 * reaches real GitHub (the provider's enterprise base also redirects the OAuth
 * authorize/token/userinfo endpoints there). When unset, behavior is identical
 * to before.
 */
const GH_ENTERPRISE_BASE = process.env.GITHUB_ENTERPRISE_BASE_URL
const GH_API_BASE = GH_ENTERPRISE_BASE
  ? `${GH_ENTERPRISE_BASE}/api/v3`
  : 'https://api.github.com'

/**
 * Current time in ms. In E2E test mode only, it is read from the mock server so
 * tests can fast-forward past the hourly re-check window without really waiting
 * an hour. In production (and whenever the mock is absent) it is the real wall
 * clock.
 */
async function nowMs(): Promise<number> {
  if (process.env.E2E_TEST_MODE === '1' && GH_ENTERPRISE_BASE) {
    try {
      const res = await fetch(`${GH_ENTERPRISE_BASE}/__clock`, {
        cache: 'no-store'
      })
      if (res.ok) return ((await res.json()) as { now: number }).now
    } catch {
      // fall through to the real clock
    }
  }
  return Date.now()
}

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
      `${GH_API_BASE}/user/memberships/orgs/${ALLOWED_ORG}`,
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
      authorization: { params: { scope: 'read:user read:org' } },
      // Test-only: point the whole OAuth flow at the local mock. Undefined in
      // production, so the provider uses real github.com.
      enterprise: GH_ENTERPRISE_BASE ? { baseUrl: GH_ENTERPRISE_BASE } : undefined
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
        // local http://localhost dev and for E2E tests (which run the prod
        // build over http://localhost, where browsers reject Secure cookies).
        secure:
          process.env.NODE_ENV === 'production' &&
          process.env.E2E_TEST_MODE !== '1',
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
      const login = (profile?.login as string | undefined) ?? ''

      if (!accessToken) {
        await setNonMemberCookie(login)
        return '/not-member?reason=not'
      }

      const state = await fetchMembershipState(accessToken)
      if (state === 'active') return true

      // Refused: remember the handle in a signed cookie (not the URL).
      await setNonMemberCookie(login)
      return state === 'pending'
        ? '/not-member?reason=pending'
        : '/not-member?reason=not'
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
        token.lastChecked = await nowMs()
        return token
      }

      // Hourly re-check for existing sessions.
      const age = (await nowMs()) - (token.lastChecked ?? 0)
      if (token.accessToken && age > MEMBERSHIP_TTL_MS) {
        const state = await fetchMembershipState(token.accessToken)
        token.lastChecked = await nowMs()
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

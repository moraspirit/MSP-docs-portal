import type { DefaultSession } from 'next-auth'

type Membership = 'active' | 'removed'

declare module 'next-auth' {
  interface Session {
    /** 'active' = org member; 'removed' = was a member, lost access on re-check. */
    membership?: Membership
    user: {
      login?: string
      avatar?: string
    } & DefaultSession['user']
  }
}

// `next-auth/jwt` just re-exports from `@auth/core/jwt`, so the JWT interface
// must be augmented where it's actually declared for the merge to take effect.
declare module '@auth/core/jwt' {
  interface JWT {
    /** GitHub OAuth token — used only server-side for membership checks. */
    accessToken?: string
    login?: string
    avatar?: string
    membership?: Membership
    /** Epoch ms of the last org-membership check. */
    lastChecked?: number
  }
}

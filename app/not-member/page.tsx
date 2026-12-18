import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { auth, ALLOWED_ORG } from '@/auth'
import { AuthSplitLayout } from '@/components/auth/auth-split-layout'
import { AuthBottomLeft } from '@/components/auth/auth-bottom-left'
import {
  TryAgainButton,
  UseAnotherAccountButton
} from '@/components/auth/auth-buttons'
import { ClearNonMemberCookie } from '@/components/auth/clear-non-member-cookie'
import { ReadOnlyField } from '@/components/ui/read-only-field'
import { Chip } from '@/components/ui/chip'
import { LockIcon } from '@/components/ui/icons'
import { NM_COOKIE, readNonMember } from '@/lib/non-member-cookie'

export const metadata: Metadata = { title: 'No access' }

type SearchParams = Promise<{ reason?: string }>
type Reason = 'not' | 'pending' | 'removed'

const COPY: Record<
  Reason,
  { h1: string; body: string; chip: 'coral' | 'amber'; chipText: string }
> = {
  not: {
    h1: "You're not in the org",
    body: `Only active members of the ${ALLOWED_ORG} GitHub organization can read these docs. If you should have access, ask an organization owner to add you.`,
    chip: 'coral',
    chipText: 'Not a member'
  },
  pending: {
    h1: 'Your invite is still pending',
    body: `You've been invited to the ${ALLOWED_ORG} organization but haven't accepted yet. Accept it on GitHub, then try again.`,
    chip: 'amber',
    chipText: 'Pending'
  },
  removed: {
    h1: 'Your access has ended',
    body: `You're no longer an active member of the ${ALLOWED_ORG} organization, so you can no longer read these docs. If this is a mistake, contact an organization owner.`,
    chip: 'coral',
    chipText: 'Not a member'
  }
}

export default async function NotMemberPage({
  searchParams
}: {
  searchParams: SearchParams
}) {
  const { reason: reasonParam } = await searchParams
  const reason: Reason = (['not', 'pending', 'removed'] as const).includes(
    reasonParam as Reason
  )
    ? (reasonParam as Reason)
    : 'not'
  const copy = COPY[reason]

  // "removed" users still carry a (flagged) session; "not"/"pending" users have
  // no session, so the handle comes from the short-lived signed cookie that the
  // signIn callback set (proxy.ts clears it after this render).
  const session = await auth()
  const cookieStore = await cookies()
  const login =
    session?.user?.login ??
    readNonMember(cookieStore.get(NM_COOKIE)?.value) ??
    null
  const avatar =
    session?.user?.avatar ??
    (login ? `https://github.com/${login}.png` : null)

  return (
    <AuthSplitLayout
      pill={{ dot: 'coral', text: 'signed in · no access' }}
      bottomLeft={
        <AuthBottomLeft
          headline="These docs are for MoraSpirit members."
          line="Membership comes from the moraspirit GitHub org."
        />
      }
      card={
        <div className="flex flex-col gap-5">
          <ClearNonMemberCookie />
          <span
            className="inline-flex size-12 items-center justify-center rounded-xl bg-coral-tint text-coral-dark"
            aria-hidden
          >
            <LockIcon width={22} height={22} />
          </span>

          <div>
            <h1 className="text-[26px] font-semibold text-ink">{copy.h1}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">{copy.body}</p>
          </div>

          <ReadOnlyField
            label="Signed in as"
            icon={
              avatar ? (
                // eslint-disable-next-line @next/next/no-img-element -- small remote GitHub avatar
                <img
                  src={avatar}
                  alt=""
                  width={22}
                  height={22}
                  className="rounded-full"
                />
              ) : undefined
            }
          >
            {login ? `@${login}` : 'your GitHub account'}
          </ReadOnlyField>

          <ReadOnlyField
            label="Organisation"
            right={<Chip variant={copy.chip}>{copy.chipText}</Chip>}
          >
            {ALLOWED_ORG}
          </ReadOnlyField>

          <div className="flex flex-col gap-3 sm:flex-row">
            <TryAgainButton callbackUrl="/" />
            <UseAnotherAccountButton callbackUrl="/" />
          </div>

          <p className="text-center text-[13px] text-muted">
            Already invited?{' '}
            <a
              href="https://github.com/moraspirit"
              className="font-semibold text-accent"
              target="_blank"
              rel="noreferrer"
            >
              Accept it on GitHub first
            </a>
          </p>
        </div>
      }
    />
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthSplitLayout } from '@/components/auth/auth-split-layout'
import { AuthBottomLeft } from '@/components/auth/auth-bottom-left'
import { ScopesDialog } from '@/components/auth/scopes-dialog'
import { ContinueWithGithubButton } from '@/components/auth/auth-buttons'
import { ReadOnlyField } from '@/components/ui/read-only-field'
import { LockIcon, ArrowRightIcon, CheckIcon } from '@/components/ui/icons'
import { ALLOWED_ORG } from '@/auth'

export const metadata: Metadata = { title: 'Sign in' }

type SearchParams = Promise<{ callbackUrl?: string }>

/** Only allow same-origin relative callback paths (no open redirects). */
function safeCallback(raw: string | undefined): string {
  if (raw && raw.startsWith('/') && !raw.startsWith('//')) return raw
  return '/'
}

export default async function LoginPage({
  searchParams
}: {
  searchParams: SearchParams
}) {
  const { callbackUrl } = await searchParams
  const target = safeCallback(callbackUrl)

  return (
    <AuthSplitLayout
      pill={{ dot: 'mint', text: 'docs.moraspirit.com · private' }}
      bottomLeft={
        <AuthBottomLeft
          headline="Everything MoraSpirit builds, written down."
          line="Setup, deploy and API docs for every MoraSpirit app, from the Web & Tech pillar."
        />
      }
      card={
        <div className="flex flex-col gap-5">
          <div>
            <h1 className="text-center text-[28px] font-semibold text-ink">
              Hi there, welcome back
            </h1>
            <p className="mt-2 text-center text-sm text-muted">
              Sign in with GitHub. Only members of the {ALLOWED_ORG} org can read
              these docs.
            </p>
          </div>

          <ReadOnlyField
            label="Organisation"
            icon={<LockIcon />}
            right={<span className="text-[13px] text-[#8A90A6]">GitHub org</span>}
          >
            {ALLOWED_ORG}
          </ReadOnlyField>

          <ReadOnlyField label="Taking you to" icon={<ArrowRightIcon />}>
            <span className="font-mono text-[13px]">{target}</span>
          </ReadOnlyField>

          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[13px] text-muted">
              <span className="inline-flex size-5 items-center justify-center rounded-md bg-accent text-white">
                <CheckIcon width={12} height={12} />
              </span>
              Stay signed in for 7 days
            </span>
            <ScopesDialog />
          </div>

          <ContinueWithGithubButton callbackUrl={target} />

          <p className="text-center text-[13px] text-muted">
            Not in the org yet?{' '}
            <Link
              href="/docs/docs-portal/maintenance"
              className="font-semibold text-accent"
            >
              Ask a maintainer
            </Link>
          </p>
        </div>
      }
    />
  )
}

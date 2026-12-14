import { auth, signOut } from '@/auth'

type SearchParams = Promise<{ reason?: string; login?: string }>

const COPY: Record<string, { title: string; body: string }> = {
  pending: {
    title: 'Your membership is pending',
    body: 'You have been invited to the moraspirit organization but haven’t accepted yet. Accept the invitation on GitHub, then sign in again.'
  },
  removed: {
    title: 'Your access was removed',
    body: 'You’re no longer an active member of the moraspirit organization, so you can no longer read these docs. If this is a mistake, contact an organization owner.'
  },
  not: {
    title: 'You don’t have access',
    body: 'Only active members of the moraspirit GitHub organization can read these docs. If you should have access, ask an organization owner to add you.'
  }
}

export default async function NotMemberPage({
  searchParams
}: {
  searchParams: SearchParams
}) {
  const { reason, login: loginParam } = await searchParams
  const copy = COPY[reason ?? 'not'] ?? COPY.not

  // "removed" users still have a (flagged) session, so read the handle from it.
  // "not"/"pending" users have no session — the handle comes via the query.
  const session = await auth()
  const handle = session?.user?.login ?? loginParam ?? null

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        fontFamily: 'var(--font-inter), system-ui, sans-serif'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1rem',
          textAlign: 'center',
          padding: '2.5rem 2rem',
          border: '1px solid rgba(0,0,0,0.1)',
          borderRadius: 16,
          boxShadow: '0 8px 30px rgba(0,0,0,0.06)'
        }}
      >
        <span
          aria-hidden
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 48,
            height: 48,
            borderRadius: 12,
            background: '#2F5BEA',
            color: '#fff',
            fontFamily: 'var(--font-space-grotesk), sans-serif',
            fontSize: 28,
            fontWeight: 700
          }}
        >
          M
        </span>
        <h1
          style={{
            fontFamily: 'var(--font-space-grotesk), sans-serif',
            fontSize: '1.5rem',
            fontWeight: 700,
            margin: 0
          }}
        >
          {copy.title}
        </h1>
        {handle && (
          <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.7 }}>
            Signed in as <strong>@{handle}</strong>
          </p>
        )}
        <p style={{ margin: 0, opacity: 0.75, fontSize: '0.95rem' }}>
          {copy.body}
        </p>

        <form
          action={async () => {
            'use server'
            // Clear any session, then send them back to sign in fresh.
            await signOut({ redirectTo: '/login' })
          }}
          style={{ width: '100%' }}
        >
          <button
            type="submit"
            style={{
              width: '100%',
              marginTop: '0.5rem',
              padding: '0.7rem 1rem',
              fontSize: '0.95rem',
              fontWeight: 600,
              color: '#2F5BEA',
              background: 'transparent',
              border: '1px solid #2F5BEA',
              borderRadius: 8,
              cursor: 'pointer'
            }}
          >
            Sign in with another account
          </button>
        </form>
      </div>
    </main>
  )
}

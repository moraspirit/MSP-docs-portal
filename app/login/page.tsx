import { signIn } from '@/auth'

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
          maxWidth: 380,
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
          MoraSpirit Docs
        </h1>
        <p style={{ margin: 0, opacity: 0.7, fontSize: '0.95rem' }}>
          Only members of the <strong>moraspirit</strong> GitHub organization
          can read these docs.
        </p>

        {target !== '/' && (
          <p style={{ margin: 0, fontSize: '0.8125rem', opacity: 0.6 }}>
            You were trying to reach{' '}
            <code
              style={{
                padding: '0.1rem 0.35rem',
                borderRadius: 4,
                background: 'rgba(47,91,234,0.1)',
                color: '#2F5BEA'
              }}
            >
              {target}
            </code>
          </p>
        )}

        <form
          action={async () => {
            'use server'
            await signIn('github', { redirectTo: target })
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
              color: '#fff',
              background: '#2F5BEA',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer'
            }}
          >
            Continue with GitHub
          </button>
        </form>
      </div>
    </main>
  )
}

'use client'

import { SessionProvider, useSession, signOut } from 'next-auth/react'

/**
 * Navbar header: avatar, @handle and a Sign out button.
 *
 * This is a CLIENT component on purpose. Reading the session on the server
 * (via `auth()`/`cookies()`) in the shared docs layout would opt every docs
 * page out of static generation, which would in turn leave Pagefind with no
 * built HTML to index. Instead we fetch the session client-side so the docs
 * pages stay static and the search index keeps working.
 */
function Menu() {
  const { data: session } = useSession()
  const login = session?.user?.login
  const avatar = session?.user?.avatar

  if (!login) return null

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
      {avatar && (
        // eslint-disable-next-line @next/next/no-img-element -- small remote avatar; next/image not worth it here
        <img
          src={avatar}
          alt=""
          width={24}
          height={24}
          style={{ borderRadius: '50%' }}
        />
      )}
      <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>@{login}</span>
      <button
        type="button"
        onClick={() => signOut({ redirectTo: '/login' })}
        style={{
          fontSize: '0.8125rem',
          fontWeight: 600,
          color: '#2F5BEA',
          background: 'transparent',
          border: '1px solid currentColor',
          borderRadius: 6,
          padding: '0.25rem 0.6rem',
          cursor: 'pointer'
        }}
      >
        Sign out
      </button>
    </div>
  )
}

export function UserMenu() {
  return (
    <SessionProvider>
      <Menu />
    </SessionProvider>
  )
}

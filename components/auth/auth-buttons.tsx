'use client'

import { useState } from 'react'
import { signIn, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { SignInIcon } from '@/components/ui/icons'

/** Primary "Continue with GitHub" button (loading while redirecting). */
export function ContinueWithGithubButton({ callbackUrl }: { callbackUrl: string }) {
  const [loading, setLoading] = useState(false)
  return (
    <Button
      variant="primary"
      className="w-full"
      leftIcon={<SignInIcon />}
      loading={loading}
      loadingText="Connecting to GitHub…"
      onClick={() => {
        setLoading(true)
        void signIn('github', { callbackUrl })
      }}
    >
      Continue with GitHub
    </Button>
  )
}

/** /not-member "Try again" — retry the same sign-in. */
export function TryAgainButton({ callbackUrl }: { callbackUrl: string }) {
  const [loading, setLoading] = useState(false)
  return (
    <Button
      variant="primary"
      className="w-full"
      loading={loading}
      loadingText="Retrying…"
      onClick={() => {
        setLoading(true)
        void signIn('github', { callbackUrl })
      }}
    >
      Try again
    </Button>
  )
}

/**
 * /not-member "Use another account" — drop any local state and start a fresh
 * GitHub sign-in. (GitHub reuses its own session; this at least lets a user who
 * is signed into the wrong GitHub account retry after switching there.)
 */
export function UseAnotherAccountButton({ callbackUrl }: { callbackUrl: string }) {
  const [loading, setLoading] = useState(false)
  return (
    <Button
      variant="outline"
      className="w-full"
      loading={loading}
      loadingText="Switching…"
      onClick={async () => {
        setLoading(true)
        await signOut({ redirect: false })
        void signIn('github', { callbackUrl })
      }}
    >
      Use another account
    </Button>
  )
}

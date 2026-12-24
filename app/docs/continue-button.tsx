'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { LAST_VISIT_KEY } from '@/components/last-visit-tracker'
import styles from '@/components/dashboard.module.css'

type LastVisit = { path: string; title: string }

/**
 * "Continue where you left off" button. Reads the last-visited doc page from
 * localStorage (written by LastVisitTracker) via useSyncExternalStore, so the
 * server snapshot (null -> writer-guide fallback) matches the first client
 * render and there's no hydration mismatch. After mount it re-reads and, if a
 * page is stored, links there instead.
 */
function subscribe(onChange: () => void): () => void {
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}

function getSnapshot(): string | null {
  try {
    return localStorage.getItem(LAST_VISIT_KEY)
  } catch {
    return null
  }
}

function getServerSnapshot(): string | null {
  return null
}

/** Parse + validate the stored value; only an internal doc path is trusted. */
function parseLast(raw: string | null): LastVisit | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<LastVisit>
    if (
      parsed &&
      typeof parsed.path === 'string' &&
      parsed.path.startsWith('/docs/') &&
      typeof parsed.title === 'string' &&
      parsed.title.length > 0
    ) {
      return { path: parsed.path, title: parsed.title }
    }
  } catch {
    // Ignore malformed JSON; fall back below.
  }
  return null
}

export function ContinueButton({
  fallbackHref,
  fallbackLabel
}: {
  fallbackHref: string
  fallbackLabel: string
}) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const last = parseLast(raw)

  const href = last ? last.path : fallbackHref
  const label = last ? `Continue: ${last.title}` : fallbackLabel

  return (
    <Link href={href} className={styles.continueBtn}>
      <span className={styles.continueBtnLabel}>{label}</span>
      <span aria-hidden>→</span>
    </Link>
  )
}

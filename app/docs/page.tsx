import type { Metadata } from 'next'
import Link from 'next/link'
import { auth } from '@/auth'
import { AppHeader } from '@/components/app-header'
import { BlueCurve } from '@/components/blue-curve'
import { GlassBackdrop } from '@/components/glass-backdrop'
import { AppCard, AddAppCard, ViewAllCard } from '@/components/dashboard-cards'
import { ContinueButton } from './continue-button'
import { APPS, firstPage, WRITER_GUIDE_HREF } from '@/lib/apps'
import {
  ALLOWED_ORG,
  membershipCheckLabel,
  sessionLengthLabel
} from '@/lib/auth-config'
import styles from '@/components/dashboard.module.css'

export const metadata: Metadata = {
  title: 'Dashboard'
}

/** How many app cards the landing page shows before linking to /docs/all. */
const LANDING_LIMIT = 3

/** "Alex Rivers" -> "Alex"; a bare handle stays as-is. */
function firstName(nameOrLogin: string): string {
  return nameOrLogin.trim().split(/\s+/)[0] || nameOrLogin
}

export default async function DashboardPage() {
  const session = await auth()
  const who = firstName(session?.user?.login ?? 'there')

  const shown = APPS.slice(0, LANDING_LIMIT)
  const hasMore = APPS.length > LANDING_LIMIT

  return (
    <>
      <AppHeader />
      <main className={styles.main}>
        {/* 1. Welcome banner */}
        <section className={styles.banner} aria-labelledby="welcome-title">
          <GlassBackdrop />
          <BlueCurve />
          <div className={styles.bannerContent}>
            <span className={styles.eyebrow}>Dashboard</span>
            <h1 id="welcome-title" className={styles.welcomeTitle}>
              Welcome back, {who}
            </h1>
            <p className={styles.welcomeSub}>
              Pick up where you left off, or choose an app below.
            </p>
            <ContinueButton
              fallbackHref={WRITER_GUIDE_HREF}
              fallbackLabel="Start with the writer guide"
            />
          </div>
        </section>

        {/* 2. App cards (first few; the rest live on /docs/all) */}
        <div className={styles.appGrid}>
          {shown.map((app) => (
            <AppCard key={app.slug} app={app} />
          ))}
          {hasMore ? <ViewAllCard total={APPS.length} /> : <AddAppCard />}
        </div>

        {/* 3. Bottom row */}
        <div className={styles.bottomRow}>
          {/* Start here */}
          <section className={styles.card} aria-labelledby="start-here">
            <h2 id="start-here" className={styles.cardHeading}>
              Start here
            </h2>
            <ul className={styles.startList}>
              {shown.map((app) => {
                const page = firstPage(app)
                return (
                  <li key={app.slug}>
                    <Link href={page.href} className={styles.startItem}>
                      <span
                        className={styles.startDot}
                        style={{ background: app.tileColor }}
                        aria-hidden
                      />
                      {app.name}: {page.title}
                      <span className={styles.startArrow} aria-hidden>
                        →
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* Your access */}
          <section className={styles.accessCard} aria-labelledby="your-access">
            <h2 id="your-access" className={styles.accessHeading}>
              Your access
            </h2>
            <div className={styles.statRow}>
              <div className={styles.stat}>
                <span className={styles.statLabel}>GitHub org</span>
                <span className={styles.statValue}>
                  <span className={styles.statDot} aria-hidden />
                  {ALLOWED_ORG}
                </span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statLabel}>Membership check</span>
                <span className={styles.statValue}>{membershipCheckLabel()}</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statLabel}>Session</span>
                <span className={styles.statValue}>{sessionLengthLabel()}</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}

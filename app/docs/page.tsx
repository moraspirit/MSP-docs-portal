import type { Metadata } from 'next'
import Link from 'next/link'
import { auth } from '@/auth'
import { AppHeader } from '@/components/app-header'
import { AppIcon } from '@/components/app-icon'
import { BlueCurve } from '@/components/blue-curve'
import { GlassBackdrop } from '@/components/glass-backdrop'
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

/** "Alex Rivers" -> "Alex"; a bare handle stays as-is. */
function firstName(nameOrLogin: string): string {
  return nameOrLogin.trim().split(/\s+/)[0] || nameOrLogin
}

export default async function DashboardPage() {
  const session = await auth()
  const who = firstName(session?.user?.login ?? 'there')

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

        {/* 2. App cards */}
        <div className={styles.appGrid}>
          {APPS.map((app) => (
            <Link key={app.slug} href={firstPage(app).href} className={styles.appCard}>
              <AppIcon letter={app.icon} color={app.tileColor} />
              <span className={styles.appCardName}>{app.name}</span>
              <p className={styles.appCardDesc}>{app.description}</p>
              <span className={styles.appCardPages} style={{ color: app.textColor }}>
                {app.pages.length} {app.pages.length === 1 ? 'page' : 'pages'} →
              </span>
            </Link>
          ))}

          {/* "Add an app" card */}
          <div className={styles.addCard}>
            <span className={styles.addCardTitle}>Add an app</span>
            <code className={styles.addCode}>npm run new-app my-app</code>
            <Link href={WRITER_GUIDE_HREF} className={styles.addLink}>
              Writer guide →
            </Link>
          </div>
        </div>

        {/* 3. Bottom row */}
        <div className={styles.bottomRow}>
          {/* Start here */}
          <section className={styles.card} aria-labelledby="start-here">
            <h2 id="start-here" className={styles.cardHeading}>
              Start here
            </h2>
            <ul className={styles.startList}>
              {APPS.map((app) => {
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

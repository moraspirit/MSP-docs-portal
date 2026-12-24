import type { Metadata } from 'next'
import Link from 'next/link'
import { AppHeader } from '@/components/app-header'
import { AppCard, AddAppCard } from '@/components/dashboard-cards'
import { APPS } from '@/lib/apps'
import styles from '@/components/dashboard.module.css'

export const metadata: Metadata = {
  title: 'All docs'
}

export default function AllDocsPage() {
  return (
    <>
      <AppHeader />
      <main className={styles.main}>
        <div className={styles.allHeader}>
          <Link href="/docs" className={styles.backLink}>
            ← Dashboard
          </Link>
          <h1 className={styles.allTitle}>
            All documentation
            <span className={styles.allCount}>{APPS.length} apps</span>
          </h1>
          <p className={styles.allIntro}>
            Every documented MoraSpirit app. Pick one to open its docs.
          </p>
        </div>

        <div className={styles.appGrid}>
          {APPS.map((app) => (
            <AppCard key={app.slug} app={app} />
          ))}
          <AddAppCard />
        </div>
      </main>
    </>
  )
}

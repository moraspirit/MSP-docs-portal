import Link from 'next/link'
import { AppIcon } from '@/components/app-icon'
import { firstPage, WRITER_GUIDE_HREF, type AppInfo } from '@/lib/apps'
import styles from './dashboard.module.css'

/** A single app's card: icon, name, description, page count. Links to its first page. */
export function AppCard({ app }: { app: AppInfo }) {
  return (
    <Link href={firstPage(app).href} className={styles.appCard}>
      <AppIcon letter={app.icon} color={app.tileColor} />
      <span className={styles.appCardName}>{app.name}</span>
      <p className={styles.appCardDesc}>{app.description}</p>
      <span className={styles.appCardPages} style={{ color: app.textColor }}>
        {app.pages.length} {app.pages.length === 1 ? 'page' : 'pages'} →
      </span>
    </Link>
  )
}

/** The dashed "Add an app" call-to-action card. */
export function AddAppCard() {
  return (
    <div className={styles.addCard}>
      <span className={styles.addCardTitle}>Add an app</span>
      <code className={styles.addCode}>npm run new-app my-app</code>
      <Link href={WRITER_GUIDE_HREF} className={styles.addLink}>
        Writer guide →
      </Link>
    </div>
  )
}

/** A card linking to the full /docs/all listing, shown when apps exceed the landing limit. */
export function ViewAllCard({ total }: { total: number }) {
  return (
    <Link href="/docs/all" className={styles.viewAllCard}>
      <span className={styles.viewAllCount}>{total}</span>
      <span className={styles.viewAllTitle}>View all docs</span>
      <span className={styles.viewAllLink}>See every app →</span>
    </Link>
  )
}

import Link from 'next/link'
import { UserMenu } from '@/components/user-menu'
import styles from './dashboard.module.css'

/**
 * Top bar for the standalone dashboard (outside the Nextra docs chrome).
 * Brand returns to the dashboard; the client-side UserMenu shows the signed-in
 * handle, avatar and a sign-out button.
 */
export function AppHeader() {
  return (
    <header className={styles.appHeader}>
      <Link href="/docs" className={styles.appHeaderBrand}>
        <span className={styles.appHeaderMark} aria-hidden>
          M
        </span>
        MoraSpirit Docs
      </Link>
      <UserMenu />
    </header>
  )
}

import styles from './dashboard.module.css'

/**
 * The large accent circle that sweeps in from the right of the welcome banner,
 * making the right ~45% blue. Purely decorative.
 */
export function BlueCurve() {
  return <div className={styles.bannerCurve} aria-hidden />
}

import styles from './dashboard.module.css'

/**
 * The frosted panel on the left of the welcome banner: a mini preview of a doc
 * page (a few text lines plus a small dark code block). Purely decorative.
 */
export function GlassBackdrop() {
  return (
    <div className={styles.glassWrap} aria-hidden>
      <div className={styles.glassPanel}>
        <div className={styles.glassLine} />
        <div className={`${styles.glassLine} ${styles.glassLineShort}`} />
        <div className={styles.glassLine} />
        <div className={styles.glassCode}>
          <div className={`${styles.glassCodeLine} ${styles.codeBlue}`} />
          <div className={`${styles.glassCodeLine} ${styles.codeMint}`} />
          <div className={`${styles.glassCodeLine} ${styles.codeCoral}`} />
        </div>
      </div>
    </div>
  )
}

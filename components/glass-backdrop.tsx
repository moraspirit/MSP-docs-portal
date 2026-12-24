import styles from './dashboard.module.css'

/**
 * A layered "product collage" on the left of the welcome banner: a frosted
 * doc-page preview, a search pill, a floating app tile and a status chip.
 * Purely decorative (aria-hidden) — it hints at what the portal contains.
 */
export function GlassBackdrop() {
  return (
    <div className={styles.glassWrap} aria-hidden>
      {/* Main doc-page preview */}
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

      {/* Search pill */}
      <div className={styles.glassSearch}>
        <span className={styles.glassSearchDot} />
        <span className={styles.glassSearchBar} />
      </div>

      {/* Floating app tile */}
      <div className={styles.glassTile}>
        <span className={styles.glassTileIcon}>W</span>
        <div className={styles.glassTileText}>
          <span className={styles.glassTileName} />
          <span className={styles.glassTileSub} />
        </div>
        <span className={styles.glassTilePill}>3 pages</span>
      </div>

      {/* Status chip */}
      <div className={styles.glassChip}>
        <span className={styles.glassChipDot} />
        <span className={styles.glassChipBar} />
      </div>
    </div>
  )
}

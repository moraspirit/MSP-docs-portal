import styles from './dashboard.module.css'

/**
 * A small rounded tile with the app's single-letter mark. Decorative: the app
 * name always appears as real text next to it, so the letter is aria-hidden.
 */
export function AppIcon({
  letter,
  color,
  size = 44
}: {
  letter: string
  color: string
  size?: number
}) {
  return (
    <span
      aria-hidden
      className={styles.appIcon}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.27),
        background: color,
        color: '#fff',
        fontFamily: 'var(--font-poppins), system-ui, sans-serif',
        fontWeight: 700,
        fontSize: Math.round(size * 0.45),
        lineHeight: 1,
        flex: 'none'
      }}
    >
      {letter}
    </span>
  )
}

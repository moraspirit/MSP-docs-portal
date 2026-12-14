export function Logo() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        fontFamily: 'var(--font-space-grotesk), sans-serif',
        fontWeight: 700
      }}
    >
      <span
        aria-hidden
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 28,
          height: 28,
          borderRadius: 8,
          background: '#2F5BEA',
          color: '#fff',
          fontSize: 18,
          lineHeight: 1
        }}
      >
        M
      </span>
      <span>MoraSpirit Docs</span>
    </span>
  )
}

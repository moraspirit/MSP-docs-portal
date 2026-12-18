import { cn } from '@/lib/cn'

type LogoVariant = 'accent' | 'white'
type LogoSize = 28 | 32 | 40

const VARIANTS: Record<LogoVariant, string> = {
  accent: 'bg-accent text-white',
  white: 'bg-white text-accent'
}

const SIZES: Record<LogoSize, string> = {
  28: 'size-7 rounded-lg text-base',
  32: 'size-8 rounded-[9px] text-lg',
  40: 'size-10 rounded-[10px] text-[22px]'
}

/** The "M" brand mark. `accent` = blue tile/white M; `white` = white tile/blue M. */
export function LogoMark({
  variant = 'accent',
  size = 40,
  className
}: {
  variant?: LogoVariant
  size?: LogoSize
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-display font-bold leading-none',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
    >
      M
    </span>
  )
}

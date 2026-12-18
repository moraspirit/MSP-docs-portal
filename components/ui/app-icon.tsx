import { cn } from '@/lib/cn'

type IconColor = 'accent' | 'coral' | 'mint'
type IconSize = 24 | 44 | 48

const COLORS: Record<IconColor, string> = {
  accent: 'bg-accent',
  coral: 'bg-coral',
  mint: 'bg-mint'
}

const SIZES: Record<IconSize, string> = {
  24: 'size-6 rounded-md text-[11px]',
  44: 'size-11 rounded-xl text-lg',
  48: 'size-12 rounded-xl text-xl'
}

/**
 * A coloured rounded tile with a single letter. Decorative (the app name is
 * always shown as text nearby), so it's aria-hidden.
 */
export function AppIcon({
  letter,
  color = 'accent',
  size = 44,
  className
}: {
  letter: string
  color?: IconColor
  size?: IconSize
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-display font-bold leading-none text-white',
        COLORS[color],
        SIZES[size],
        className
      )}
    >
      {letter}
    </span>
  )
}

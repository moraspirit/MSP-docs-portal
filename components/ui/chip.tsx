import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type ChipVariant = 'blue' | 'coral' | 'mint' | 'amber' | 'ink' | 'white'

const VARIANTS: Record<ChipVariant, string> = {
  blue: 'bg-blue-tint text-accent-dark',
  coral: 'bg-coral-tint text-coral-dark',
  mint: 'bg-mint-tint text-mint-dark',
  amber: 'bg-[#FFF4D6] text-[#8A5B00]',
  ink: 'bg-ink text-white',
  white: 'bg-white text-ink'
}

export function Chip({
  variant = 'blue',
  className,
  children
}: {
  variant?: ChipVariant
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
        VARIANTS[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

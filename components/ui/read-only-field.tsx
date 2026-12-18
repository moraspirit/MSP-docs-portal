import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * A non-interactive, labelled display field: left icon, a value, and an
 * optional right-hand slot. Not an <input> — it only shows information.
 */
export function ReadOnlyField({
  label,
  icon,
  right,
  className,
  children
}: {
  label: string
  icon?: ReactNode
  right?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-[13px] font-medium text-muted">{label}</span>
      <div className="flex h-12 items-center gap-2.5 rounded-field border border-line bg-field px-3.5">
        {icon ? <span className="shrink-0 text-muted">{icon}</span> : null}
        <span className="min-w-0 truncate text-[15px] font-medium text-ink">
          {children}
        </span>
        {right ? <span className="ml-auto shrink-0">{right}</span> : null}
      </div>
    </div>
  )
}

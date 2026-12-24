'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { closestPages, type AppColor } from '@/lib/apps'
import { ReadOnlyField } from '@/components/ui/read-only-field'
import { ArrowRightIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'

const DOT: Record<AppColor, string> = {
  accent: 'bg-accent',
  coral: 'bg-coral',
  mint: 'bg-mint'
}

/**
 * The path-dependent part of the 404: the attempted path and the closest real
 * pages. A client component because the attempted path is only known in the
 * browser (usePathname), not at prerender time.
 */
export function NotFoundSuggestions() {
  const pathname = usePathname() || '/'
  const segments = pathname.split('/').filter(Boolean)
  const last = segments.length ? segments[segments.length - 1] : pathname
  const prefix = pathname.slice(0, pathname.length - last.length)
  const suggestions = closestPages(pathname, 2)

  return (
    <>
      <ReadOnlyField label="You tried">
        <span className="font-mono text-[13px]">
          <span className="text-muted">{prefix}</span>
          <span className="text-coral-dark line-through">{last}</span>
        </span>
      </ReadOnlyField>

      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-muted">Maybe you meant</span>
        <div className="flex flex-col gap-2">
          {suggestions.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              className="flex items-center gap-3 rounded-field border border-line px-3.5 py-2.5 text-sm font-medium text-ink hover:bg-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <span className={cn('size-2 rounded-full', DOT[page.color])} aria-hidden />
              {page.appName}: {page.title}
              <ArrowRightIcon className="ml-auto text-muted" width={16} height={16} />
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

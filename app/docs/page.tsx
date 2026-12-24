import type { Metadata } from 'next'
import Link from 'next/link'
import { AppHeader } from '@/components/app-header'
import { APPS, firstPage } from '@/lib/apps'

export const metadata: Metadata = {
  title: 'Documentation'
}

export default function DashboardPage() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-2xl font-semibold text-ink">Documentation</h1>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {APPS.map((app) => (
            <Link
              key={app.slug}
              href={firstPage(app).href}
              className="rounded-xl border border-line bg-white p-5 hover:border-accent"
            >
              <span className="block text-base font-semibold text-ink">
                {app.name}
              </span>
              <span className="mt-2 block text-sm text-muted">
                {app.description}
              </span>
            </Link>
          ))}
        </div>
      </main>
    </>
  )
}

import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { ReactNode } from 'react'
import Image from 'next/image'
import { LogoMark } from '@/components/ui/logo-mark'
import { cn } from '@/lib/cn'

const CREDIT = 'Photo: Alen Joe Chacko / Pexels'

type DotColor = 'mint' | 'coral' | 'amber' | 'accent'

const DOT: Record<DotColor, string> = {
  mint: 'bg-mint',
  coral: 'bg-coral',
  amber: 'bg-[#E0A52B]',
  accent: 'bg-accent'
}

export type PillProps = { dot: DotColor; text: string }

/** Shared full-screen split layout for /login, /not-member and the 404 page. */
export function AuthSplitLayout({
  pill,
  bottomLeft,
  card
}: {
  pill: PillProps
  bottomLeft: ReactNode
  card: ReactNode
}) {
  const hasHero = existsSync(
    join(process.cwd(), 'public', 'login', 'hero.webp')
  )

  return (
    <div className="relative flex min-h-screen flex-col bg-navy md:block md:overflow-hidden">
      {/* Background: photo (or glass fallback). A band on mobile, full on md+. */}
      <div className="relative h-60 w-full overflow-hidden md:absolute md:inset-0 md:h-full">
        {hasHero ? (
          <>
            <Image
              src="/login/hero.webp"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-left md:object-center"
            />
            {/* Soft fade behind the bottom-left text (desktop only). */}
            <div className="pointer-events-none absolute bottom-0 left-0 hidden h-1/2 w-3/5 bg-[linear-gradient(to_top_right,rgba(5,11,34,0.7),transparent_60%)] lg:block" />
          </>
        ) : (
          <GlassFallback />
        )}
      </div>

      {/* Top-left brand (sits on the photo / mobile band). */}
      <div className="absolute left-5 top-5 z-10 flex items-center gap-2.5 md:left-12 md:top-10">
        <LogoMark variant="white" size={32} />
        <span className="font-display text-lg font-semibold text-white">
          MoraSpirit Docs
        </span>
      </div>

      {/* Top-right pill (desktop/tablet only). */}
      <div className="absolute right-10 top-10 z-10 hidden items-center gap-2 rounded-full border border-[rgba(220,227,255,0.35)] bg-white/[0.08] px-4 py-2 text-[13px] text-white md:flex">
        <span className={cn('size-2 rounded-full', DOT[pill.dot])} aria-hidden />
        {pill.text}
      </div>

      {/* Bottom-left slot (lg and up only). */}
      <div className="absolute bottom-16 left-14 z-10 hidden max-w-[560px] text-white lg:block">
        {bottomLeft}
      </div>

      {/* Card: flows under the band on mobile; anchored right on desktop. */}
      <div
        className={cn(
          'relative z-10 flex grow flex-col md:grow-0',
          '-mt-8 w-full rounded-t-banner bg-white p-6 md:mt-0 md:w-[440px] md:rounded-banner md:p-10',
          'md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2',
          'lg:left-[61%] lg:translate-x-0',
          'md:shadow-[0_24px_70px_rgba(3,10,34,0.55)]'
        )}
      >
        {card}
        {/* Credit moves to the bottom of the card on mobile. */}
        <p className="mt-4 text-center text-[11px] text-muted md:hidden">{CREDIT}</p>
      </div>

      {/* Bottom-right credit (desktop only). */}
      <div className="absolute bottom-6 right-8 z-10 hidden text-xs text-white/60 md:block">
        {CREDIT}
      </div>
    </div>
  )
}

/** Shown when public/login/hero.webp is missing: navy with 3 blurred blobs. */
function GlassFallback() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-navy" aria-hidden>
      <div className="absolute -left-10 -top-16 size-[360px] rounded-full bg-accent opacity-60 blur-[80px]" />
      <div className="absolute bottom-[-120px] left-[18%] size-[420px] rounded-full bg-coral opacity-60 blur-[80px]" />
      <div className="absolute left-[-80px] top-[38%] size-[320px] rounded-full bg-mint opacity-60 blur-[80px]" />
    </div>
  )
}

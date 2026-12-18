'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { CloseIcon } from '@/components/ui/icons'

/**
 * "What we can see" — an accessible modal (Radix Dialog gives focus trap, Esc
 * and aria wiring) explaining the two OAuth scopes we request.
 */
export function ScopesDialog() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="rounded-md text-[13px] font-semibold text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          What we can see
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/45" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(460px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-[18px] bg-white p-7 text-ink shadow-[0_30px_70px_rgba(11,16,32,0.3)] focus:outline-none">
          <div className="mb-4 flex items-start justify-between gap-3">
            <Dialog.Title className="text-xl font-semibold">
              What we can see
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close"
                className="inline-flex size-8 items-center justify-center rounded-lg bg-field text-muted hover:bg-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <CloseIcon width={16} height={16} />
              </button>
            </Dialog.Close>
          </div>

          <ul className="mb-4 flex flex-col gap-3.5">
            <li className="flex gap-3">
              <span className="shrink-0 pt-0.5 font-mono text-[13px] font-semibold text-accent">
                read:user
              </span>
              <p className="text-sm leading-relaxed text-muted">
                Your GitHub name and avatar, shown in the header while
                you&apos;re signed in.
              </p>
            </li>
            <li className="flex gap-3">
              <span className="shrink-0 pt-0.5 font-mono text-[13px] font-semibold text-accent">
                read:org
              </span>
              <p className="text-sm leading-relaxed text-muted">
                Whether you&apos;re an active member of the moraspirit
                organization — this is what grants access.
              </p>
            </li>
          </ul>

          <Dialog.Description className="text-[13px] leading-relaxed text-muted">
            No password is ever stored. Sign-in happens entirely on GitHub.
          </Dialog.Description>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

'use client'

import { useState } from 'react'
import { cn } from '@/lib/cn'
import { CopyIcon, CheckIcon } from './icons'

/**
 * A dark code block with a copy button. Lines beginning with "$" are shown as
 * shell prompts (the "$" is tinted and not included when copied).
 */
export function CodeBlock({
  code,
  className
}: {
  code: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const lines = code.replace(/\n+$/, '').split('\n')

  function copy() {
    navigator.clipboard?.writeText(code).then(
      () => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1200)
      },
      () => {
        /* clipboard blocked — ignore */
      }
    )
  }

  return (
    <div
      className={cn(
        'relative rounded-card bg-navy p-4 font-mono text-[13.5px] leading-[1.85] text-[#E4E9FF]',
        className
      )}
    >
      <button
        type="button"
        onClick={copy}
        className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        {copied ? <CheckIcon width={13} height={13} /> : <CopyIcon />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="overflow-x-auto pr-16">
        <code>
          {lines.map((line, i) => {
            const isPrompt = line.startsWith('$')
            return (
              <span key={i} className="block">
                {isPrompt ? (
                  <>
                    <span className="text-[#8EA2FF]">$</span>
                    {line.slice(1)}
                  </>
                ) : (
                  line
                )}
              </span>
            )
          })}
        </code>
      </pre>
    </div>
  )
}

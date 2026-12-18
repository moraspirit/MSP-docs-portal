import type { ButtonHTMLAttributes, ReactNode } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'outline' | 'white'
type Size = 'lg' | 'md'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-ink text-white hover:bg-accent-dark',
  outline: 'bg-white border border-line text-ink hover:bg-field',
  white: 'bg-white text-ink hover:bg-field'
}

const SIZES: Record<Size, string> = {
  lg: 'h-[52px] px-5 text-[15px]',
  md: 'h-[40px] px-4 text-sm'
}

function buttonClasses(variant: Variant, size: Size, className?: string): string {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-field font-display font-semibold',
    'transition-colors motion-reduce:transition-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
    'disabled:opacity-70 disabled:cursor-not-allowed',
    VARIANTS[variant],
    SIZES[size],
    className
  )
}

function Spinner() {
  return (
    <span
      aria-hidden
      className="size-[18px] shrink-0 rounded-full border-2 border-current/40 border-t-current motion-safe:animate-spin"
    />
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  loading?: boolean
  loadingText?: string
  leftIcon?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'lg',
  loading = false,
  loadingText,
  leftIcon,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <>
          <Spinner />
          {loadingText ?? children}
        </>
      ) : (
        <>
          {leftIcon}
          {children}
        </>
      )}
    </button>
  )
}

type ButtonLinkProps = {
  href: string
  variant?: Variant
  size?: Size
  leftIcon?: ReactNode
  className?: string
  children: ReactNode
}

/** A link styled as a button (real <a> for navigation). */
export function ButtonLink({
  href,
  variant = 'primary',
  size = 'lg',
  leftIcon,
  className,
  children
}: ButtonLinkProps) {
  return (
    <Link href={href} className={buttonClasses(variant, size, className)}>
      {leftIcon}
      {children}
    </Link>
  )
}

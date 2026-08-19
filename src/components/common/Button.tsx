import { cn } from '@/lib/cn'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  children: ReactNode
}

const variants: Record<Variant, string> = {
  primary: 'bg-[var(--primary)] text-[var(--primary-fg)] shadow-sm hover:bg-[var(--primary-hover)]',
  secondary: 'bg-[var(--primary-soft)] text-[var(--primary)] hover:brightness-[0.98]',
  ghost: 'bg-transparent text-[var(--text)] hover:bg-[var(--bg)]',
  danger: 'bg-[var(--danger)] text-white shadow-sm hover:opacity-90',
  outline:
    'border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-h)] hover:bg-[var(--bg)]',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5 rounded-[var(--radius-sm)]',
  md: 'h-11 px-4 text-sm gap-2 rounded-[var(--radius-sm)]',
  lg: 'h-12 px-5 text-base gap-2 rounded-[var(--radius)]',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

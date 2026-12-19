import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-bold outline-none transition-[transform,box-shadow,background-color,border-color] duration-150 focus-visible:ring-3 focus-visible:ring-brand-300 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "rounded-lg border border-brand-500 bg-brand-500 text-lg font-extrabold text-on-brand shadow-[0_4px_0_var(--brand-700)] active:translate-y-1 active:shadow-none hover:bg-brand-600",
        secondary:
          "rounded-lg border border-border bg-surface text-text shadow-[0_2px_0_var(--border)] active:translate-y-0.5 active:shadow-none hover:bg-surface-2",
        ghost:
          "rounded-lg border border-transparent bg-transparent text-brand-text hover:bg-brand-50 active:bg-brand-100",
        danger:
          "rounded-lg border border-danger bg-danger text-white dark:text-ink-900 shadow-[0_4px_0_var(--danger)] active:translate-y-1 active:shadow-none hover:brightness-95",
      },
      size: {
        sm: "h-10 px-3 text-sm",
        md: "h-11 px-4 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean
}

export function Button({
  className,
  variant,
  size,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

export { buttonVariants }

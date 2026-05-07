import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default:     'border-transparent bg-[#1B2B6B] text-white',
        secondary:   'border-[#D6DFFC] bg-[#EEF2FF] text-[#1B2B6B]',
        destructive: 'border-transparent bg-[#DC2626] text-white',
        outline:     'border-[#D6DFFC] text-[#0D1635]',
        live:        'border-transparent bg-red-500 text-white',
        success:     'border-green-200 bg-green-50 text-green-700',
        warning:     'border-amber-200 bg-amber-50 text-amber-700',
        info:        'border-blue-200 bg-blue-50 text-blue-700',
        gold:        'border-amber-200 bg-amber-50 text-amber-700',
        silver:      'border-slate-200 bg-slate-50 text-slate-600',
        navy:        'border-transparent bg-[#EEF2FF] text-[#1B2B6B]',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:         'bg-[#1B2B6B] text-white hover:bg-[#152257] shadow-navy',
        destructive:     'bg-[#DC2626] text-white hover:bg-[#B91C1C]',
        outline:         'border border-[#D6DFFC] bg-white text-[#1B2B6B] hover:bg-[#EEF2FF]',
        secondary:       'bg-[#EEF2FF] text-[#1B2B6B] hover:bg-[#D6DFFC]',
        ghost:           'text-[#1B2B6B] hover:bg-[#EEF2FF]',
        link:            'text-[#1B2B6B] underline-offset-4 hover:underline',
        cricket:         'bg-gradient-to-r from-[#1B2B6B] to-[#2D4AB0] text-white hover:from-[#152257] hover:to-[#243D9A] shadow-navy',
        'cricket-gold':  'bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white hover:from-[#D97706] hover:to-[#B45309] shadow-gold',
        'cricket-outline': 'border-2 border-[#1B2B6B] text-[#1B2B6B] hover:bg-[#1B2B6B] hover:text-white',
        'cricket-ghost': 'border border-white/20 text-white hover:bg-white/10',
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm:      'h-9 rounded-md px-4',
        lg:      'h-12 rounded-xl px-8 text-base',
        icon:    'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }

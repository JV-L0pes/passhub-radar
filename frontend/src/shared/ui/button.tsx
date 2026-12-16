import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 border text-sm font-semibold whitespace-nowrap transition-colors duration-300 select-none focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'border-ink bg-ink text-paper hover:bg-transparent hover:text-ink',
        outline: 'border-ink bg-transparent text-ink hover:bg-ink hover:text-paper',
        ghost: 'border-transparent bg-transparent text-ash hover:text-ink',
        destructive: 'border-brick bg-transparent text-brick hover:bg-brick hover:text-paper',
        link: 'border-transparent bg-transparent text-ink underline underline-offset-4 hover:text-ash',
      },
      size: {
        default: 'h-9 px-4 text-[0.8rem]',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-11 rounded-full px-6 text-[0.9rem]',
        icon: 'size-9',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap font-bold border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:translate-x-[1px] active:translate-y-[1px]",
  {
    variants: {
      variant: {
        default:
          "bg-blue-500 text-white border-black hover:bg-blue-600 shadow-[3px_3px_0_black] hover:shadow-[4px_4px_0_black] active:shadow-[2px_2px_0_black]",
        secondary:
          "bg-secondary text-secondary-foreground border-black hover:bg-secondary/80 shadow-[3px_3px_0_black] hover:shadow-[4px_4px_0_black] active:shadow-[2px_2px_0_black]",
        outline:
          "bg-background text-foreground border-black hover:bg-foreground hover:text-background shadow-[3px_3px_0_black] hover:shadow-[4px_4px_0_black] active:shadow-[2px_2px_0_black]",
        ghost: "border-transparent hover:bg-muted hover:border-black",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-sm",
        lg: "h-12 px-6 text-lg",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }

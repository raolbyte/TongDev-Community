import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { AlertCircle, CheckCircle2, Info, AlertTriangle, XCircle } from "lucide-react"

const alertVariants = cva(
  "relative w-full border-2 border-black p-4 [&>svg~*]:pl-8 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:h-5 [&>svg]:w-5",
  {
    variants: {
      variant: {
        default: "bg-background text-foreground shadow-[4px_4px_0_black]",
        info: "bg-blue-50 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200 border-blue-600 shadow-[4px_4px_0_rgb(37,99,235)] [&>svg]:text-blue-600",
        success: "bg-green-50 dark:bg-green-950/30 text-green-900 dark:text-green-200 border-green-600 shadow-[4px_4px_0_rgb(22,163,74)] [&>svg]:text-green-600",
        warning: "bg-yellow-50 dark:bg-yellow-950/30 text-yellow-900 dark:text-yellow-200 border-yellow-600 shadow-[4px_4px_0_rgb(202,138,4)] [&>svg]:text-yellow-600",
        error: "bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200 border-red-600 shadow-[4px_4px_0_rgb(220,38,38)] [&>svg]:text-red-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
))
Alert.displayName = "Alert"

const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1 font-bold leading-none tracking-tight", className)}
    {...props}
  />
))
AlertTitle.displayName = "AlertTitle"

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm [&_p]:leading-relaxed", className)}
    {...props}
  />
))
AlertDescription.displayName = "AlertDescription"

// Icon helper components
const AlertIcon = {
  Info: () => <Info className="h-5 w-5" />,
  Success: () => <CheckCircle2 className="h-5 w-5" />,
  Warning: () => <AlertTriangle className="h-5 w-5" />,
  Error: () => <XCircle className="h-5 w-5" />,
  Default: () => <AlertCircle className="h-5 w-5" />,
}

export { Alert, AlertTitle, AlertDescription, AlertIcon }

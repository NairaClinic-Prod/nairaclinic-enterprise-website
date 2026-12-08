import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-gutter-sm whitespace-nowrap font-label outline-none transition-colors duration-120 select-none focus-visible:ring-2 focus-visible:ring-light-primary/40 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "rounded-full bg-light-primary px-5 py-2 text-label-lg text-light-on-primary hover:bg-light-primary-container",
        secondary:
          "rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-label-lg text-light-on-surface hover:bg-light-surface-container-low",
        outline:
          "rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1 text-label-sm text-light-on-surface hover:bg-light-surface-container",
        tonal:
          "rounded-full bg-light-surface-container-low px-4 py-1.5 text-label-md text-light-primary hover:bg-light-surface-variant",
        ghost:
          "rounded-full px-3 py-1.5 text-label-md text-light-on-surface-variant hover:text-light-on-surface",
        icon: "size-9 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface",
        link: "text-label-md text-light-primary hover:underline",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
)

function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      type={type}
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }

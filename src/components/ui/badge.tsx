import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-full font-label text-label-sm whitespace-nowrap",
  {
    variants: {
      variant: {
        success:
          "bg-light-surface-variant px-2.5 py-0.5 text-light-primary",
        warning:
          "bg-light-secondary-container px-2.5 py-0.5 text-light-on-secondary-container",
        neutral:
          "bg-light-surface-container px-2.5 py-0.5 text-light-on-surface-variant",
        error:
          "bg-light-error-container px-2.5 py-0.5 text-light-on-error-container",
        count:
          "h-5 min-w-5 justify-center bg-light-secondary-container px-1.5 font-mono text-mono-sm text-light-on-secondary-container tabular-nums",
      },
    },
    defaultVariants: {
      variant: "success",
    },
  }
)

function Badge({
  className,
  variant = "success",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      { className: cn(badgeVariants({ variant }), className) },
      props
    ),
    render,
    state: { slot: "badge", variant },
  })
}

export { Badge, badgeVariants }

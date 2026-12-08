import { cn } from "@/lib/utils"

type IconProps = {
  name: string
  filled?: boolean
  className?: string
}

export function Icon({ name, filled = false, className }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("material-symbols-outlined", className)}
      style={filled ? { fontVariationSettings: "'FILL' 1, 'wght' 400" } : undefined}
    >
      {name}
    </span>
  )
}

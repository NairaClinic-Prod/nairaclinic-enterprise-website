import { barToneClass, type BarTone } from "@/lib/tones"
import { cn } from "@/lib/utils"

type ProgressBarProps = {
  value: number
  tone?: BarTone
  size?: "sm" | "md" | "lg"
  className?: string
}

const heightClass = { sm: "h-2", md: "h-2", lg: "h-3" }

export function ProgressBar({
  value,
  tone = "primary",
  size = "md",
  className,
}: ProgressBarProps) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-full bg-light-surface-container-low",
        heightClass[size],
        className
      )}
    >
      <div
        className={cn("h-full rounded-full", barToneClass[tone])}
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

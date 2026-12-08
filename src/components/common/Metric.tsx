import { textToneClass, type TextTone } from "@/lib/tones"
import { cn } from "@/lib/utils"

type MetricProps = {
  label: string
  value: string
  tone?: TextTone
}

export function Metric({ label, value, tone = "default" }: MetricProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-body text-body-sm text-light-on-surface-variant">
        {label}
      </span>
      <span
        className={cn(
          "font-mono text-title-lg tabular-nums",
          textToneClass[tone]
        )}
      >
        {value}
      </span>
    </div>
  )
}

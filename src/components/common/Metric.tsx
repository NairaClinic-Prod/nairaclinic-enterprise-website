import type { ReactNode } from "react"
import { textToneClass, type TextTone } from "@/lib/tones"
import { cn } from "@/lib/utils"
import { Credit } from "@/components/common/CreditMark"

type MetricProps = {
  label: string
  value: ReactNode
  tone?: TextTone
  credit?: boolean
}

export function Metric({ label, value, tone = "default", credit = false }: MetricProps) {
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
        {credit && typeof value === "number" ? <Credit value={value} /> : value}
      </span>
    </div>
  )
}

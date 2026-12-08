import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LensCard } from "@/features/overview/LensCard"
import { visitTrend } from "@/data/overview"
import { barToneClass, textToneClass } from "@/lib/tones"
import { cn } from "@/lib/utils"

export function VisitTrendCard() {
  return (
    <LensCard
      groups={["hr", "finance", "leadership"]}
      className="justify-between gap-gutter-md"
    >
      <CardHeader className="flex items-start justify-between gap-gutter-sm">
        <div>
          <CardTitle>{visitTrend.title}</CardTitle>
          <CardDescription>{visitTrend.subtitle}</CardDescription>
        </div>
        <span className="font-mono text-mono-sm text-light-primary tabular-nums">
          {visitTrend.change}
        </span>
      </CardHeader>

      <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
        <div className="grid h-40 grid-cols-6 items-end gap-gutter-sm pt-gutter-md">
          {visitTrend.bars.map((bar) => (
            <div
              key={bar.month}
              className="flex h-full flex-col items-center justify-end gap-1.5"
            >
              <span
                className={cn(
                  "font-mono text-mono-sm tabular-nums",
                  textToneClass[bar.valueTone]
                )}
              >
                {bar.visits}
              </span>
              <div
                className={cn(
                  "w-full max-w-[28px] rounded-t-sm",
                  barToneClass[bar.bar]
                )}
                style={{ height: `${bar.height}%` }}
              />
              <span
                className={cn(
                  "font-label text-label-sm",
                  textToneClass[bar.labelTone]
                )}
              >
                {bar.month}
              </span>
            </div>
          ))}
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {visitTrend.footnote}
        </p>
      </div>
    </LensCard>
  )
}

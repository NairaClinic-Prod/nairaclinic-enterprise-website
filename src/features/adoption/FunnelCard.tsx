import { ProgressBar } from "@/components/common/ProgressBar"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { funnel } from "@/data/adoption"
import { textToneClass } from "@/lib/tones"
import { cn } from "@/lib/utils"

export function FunnelCard() {
  return (
    <Card className="justify-between gap-gutter-lg">
      <CardHeader className="flex flex-col justify-between gap-gutter-sm sm:flex-row sm:items-center">
        <div>
          <CardTitle>{funnel.title}</CardTitle>
          <CardDescription>{funnel.subtitle}</CardDescription>
        </div>
        <span className="font-mono text-mono-sm text-light-primary tabular-nums">
          {funnel.retention}
        </span>
      </CardHeader>

      <div className="flex flex-col gap-gutter-md">
        {funnel.stages.map((stage) => (
          <div key={stage.label} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-title text-title-md text-light-on-surface">
                {stage.label}
              </span>
              <span
                className={cn(
                  "font-mono text-mono-md tabular-nums",
                  textToneClass[stage.tone]
                )}
              >
                {stage.figure}
              </span>
            </div>
            <ProgressBar value={stage.width} tone={stage.bar} size="lg" />
          </div>
        ))}
      </div>

      <CardFooter className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {funnel.note}
        </p>
        <span className="font-label text-label-md text-light-primary">
          {funnel.target}
        </span>
      </CardFooter>
    </Card>
  )
}

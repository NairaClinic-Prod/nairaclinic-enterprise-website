import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { resolutionOutcomes } from "@/data/adoption"
import { textToneClass } from "@/lib/tones"
import { cn } from "@/lib/utils"

export function ResolutionOutcomesCard() {
  const { privacy } = resolutionOutcomes

  return (
    <Card className="h-full justify-between gap-gutter-md">
      <CardHeader>
        <CardTitle>{resolutionOutcomes.title}</CardTitle>
        <CardDescription>{resolutionOutcomes.subtitle}</CardDescription>
      </CardHeader>

      <div className="flex flex-col">
        {resolutionOutcomes.rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between border-b border-light-outline-variant/40 py-3"
          >
            <span className="font-body text-body-md text-light-on-surface">
              {row.label}
            </span>
            <span
              className={cn(
                "font-mono text-mono-md tabular-nums",
                textToneClass[row.tone]
              )}
            >
              {row.value}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1 rounded-md bg-light-surface-container-low p-gutter-md">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-md text-light-on-surface">
            {privacy.label}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            {privacy.status}
          </span>
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {privacy.text}
        </p>
      </div>
    </Card>
  )
}

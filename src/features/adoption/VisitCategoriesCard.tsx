import { ProgressBar } from "@/components/common/ProgressBar"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { visitCategories } from "@/data/adoption"
import { textToneClass } from "@/lib/tones"
import { cn } from "@/lib/utils"

export function VisitCategoriesCard() {
  return (
    <Card className="h-full justify-between gap-gutter-lg lg:col-span-2">
      <CardHeader className="flex items-start justify-between gap-gutter-sm">
        <div>
          <CardTitle>{visitCategories.title}</CardTitle>
          <CardDescription>{visitCategories.subtitle}</CardDescription>
        </div>
        <span className="font-mono text-mono-sm text-light-primary tabular-nums">
          {visitCategories.total}
        </span>
      </CardHeader>

      <div className="flex flex-col gap-gutter-md">
        {visitCategories.items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-body-md text-light-on-surface">
                {item.label}
              </span>
              <span
                className={cn(
                  "font-mono text-mono-sm tabular-nums",
                  textToneClass[item.tone]
                )}
              >
                {item.figure}
              </span>
            </div>
            <ProgressBar value={item.width} tone={item.bar} />
          </div>
        ))}
      </div>
    </Card>
  )
}

import { SectionHeading } from "@/components/common/SectionHeading"
import { Credit } from "@/components/common/CreditMark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { recommendedActions } from "@/data/adoption"
import { textToneClass } from "@/lib/tones"
import { cn } from "@/lib/utils"

export function RecommendedActions() {
  return (
    <section
      aria-label="Recommended company actions"
      className="flex flex-col gap-gutter-md"
    >
      <SectionHeading
        title={recommendedActions.title}
        description={recommendedActions.subtitle}
        aside={
          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
            {recommendedActions.count}
          </span>
        }
      />

      <div className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-3">
        {recommendedActions.items.map((item) => (
          <Card key={item.title} className="h-full justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <Badge variant={item.tagTone}>{item.tag}</Badge>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {item.meta}
                </span>
              </div>
              <h3 className="font-title text-title-lg text-light-on-surface">
                {item.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {item.text}
              </p>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span
                className={cn(
                  "font-mono text-mono-sm tabular-nums",
                  textToneClass[item.impactTone]
                )}
              >
                {item.impactCredit !== undefined ? (
                  <><Credit compact value={item.impactCredit} />{item.impactSuffix ? ` ${item.impactSuffix}` : null}</>
                ) : (
                  item.impact
                )}
              </span>
              <Button
                variant={item.primary ? "primary" : "tonal"}
                className="px-3.5 py-1.5 text-label-sm"
              >
                {item.action}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </section>
  )
}

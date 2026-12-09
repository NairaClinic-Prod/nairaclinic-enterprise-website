import { Icon } from "@/components/common/Icon"
import { Credit } from "@/components/common/CreditMark"
import { Badge } from "@/components/ui/badge"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { processing } from "@/data/billing"

export function ProcessingCard() {
  return (
    <Card className="gap-gutter-lg">
      <CardHeader>
        <CardTitle>{processing.title}</CardTitle>
        <CardDescription>{processing.subtitle}</CardDescription>
      </CardHeader>

      <ol className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
        {processing.steps.map((step, index) => (
          <li key={step.title} className="flex gap-gutter-sm">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-light-surface-variant font-mono text-mono-sm text-light-primary">
              {index + 1}
            </span>
            <div className="flex flex-col gap-1">
              <span className="font-title text-title-md text-light-on-surface">
                {step.title}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {step.text}
              </span>
            </div>
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-1 gap-gutter-md border-t border-border pt-gutter-md md:grid-cols-3">
        {processing.settings.map((setting) => (
          <div
            key={setting.label}
            className="flex flex-col gap-1 rounded-md bg-light-surface-container-low p-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface">
                {setting.label}
              </span>
              <Badge>
                {"credit" in setting && setting.credit && typeof setting.value === "number" ? (
                  <><Credit value={setting.value} />{setting.suffix ?? ""}</>
                ) : (
                  setting.value
                )}
              </Badge>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {setting.text}
            </p>
          </div>
        ))}
      </div>

      <p className="flex items-center gap-gutter-sm font-body text-body-sm text-light-on-surface-variant">
        <Icon name="lock" className="text-[16px] text-light-primary" />
        {processing.security}
      </p>
    </Card>
  )
}

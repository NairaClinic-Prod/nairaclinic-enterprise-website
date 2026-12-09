import { Credit } from "@/components/common/CreditMark"
import { ProgressBar } from "@/components/common/ProgressBar"
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LensCard } from "@/features/overview/LensCard"
import { spendBreakdown } from "@/data/overview"

export function SpendBreakdownCard() {
  return (
    <LensCard groups={["finance", "leadership"]} className="justify-between gap-gutter-md">
      <CardHeader>
        <CardTitle>{spendBreakdown.title}</CardTitle>
        <CardDescription>{spendBreakdown.subtitle}</CardDescription>
      </CardHeader>

      <div className="flex flex-col gap-gutter-md">
        {spendBreakdown.items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-body-md text-light-on-surface">
                {item.label}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {item.share}% · <Credit value={item.amount} />
              </span>
            </div>
            <ProgressBar value={item.width} tone={item.bar} />
          </div>
        ))}
      </div>
    </LensCard>
  )
}

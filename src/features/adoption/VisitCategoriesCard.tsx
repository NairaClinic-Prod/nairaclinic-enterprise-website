import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BrandLoader } from "@/components/BrandLoader"
import { Credit } from "@/components/common/CreditMark"
import { EmptyState } from "@/components/common/EmptyState"
import { ProgressBar } from "@/components/common/ProgressBar"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"
import type { BarTone } from "@/lib/tones"

const BAR_TONES: BarTone[] = ["primary", "container", "outline", "accent"]

export function VisitCategoriesCard() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const categories = data?.categories ?? []
  const total = categories.reduce((n, c) => n + c.creditKobo, 0)

  return (
    <Card className="h-full justify-between gap-gutter-lg lg:col-span-2">
      <CardHeader>
        <div>
          <CardTitle>Visits by category</CardTitle>
          <CardDescription>Where employee visits are going</CardDescription>
        </div>
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} />
      ) : !categories.length ? (
        <EmptyState
          icon="pie_chart"
          title="No visit data yet"
          text="Category breakdowns appear once your team starts using covered care."
        />
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {categories.map((c, i) => (
            <div key={c.service} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface">
                  {c.service}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {c.visits} visit{c.visits === 1 ? "" : "s"} · <Credit value={Math.round(c.creditKobo / 100)} />
                </span>
              </div>
              <ProgressBar
                value={total ? Math.round((c.creditKobo / total) * 100) : 0}
                tone={BAR_TONES[i % BAR_TONES.length]!}
                size="lg"
              />
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {total ? ((c.creditKobo / total) * 100).toFixed(1) : "0.0"}% of spend
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

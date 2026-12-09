"use client"

import { DateRangeChip } from "@/components/common/DateRangeChip"
import { Icon } from "@/components/common/Icon"
import { PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { FunnelCard } from "@/features/adoption/FunnelCard"
import { KpiStrip } from "@/features/adoption/KpiStrip"
import { RecommendedActions } from "@/features/adoption/RecommendedActions"
import { ResolutionOutcomesCard } from "@/features/adoption/ResolutionOutcomesCard"
import { VisitCategoriesCard } from "@/features/adoption/VisitCategoriesCard"
import { adoptionHeader } from "@/data/adoption"
import { reportingPeriod } from "@/data/navigation"

export function AdoptionView() {
  return (
    <>
      <PageHeader
        title={adoptionHeader.title}
        description={adoptionHeader.description}
        actions={
          <>
            {/* <DateRangeChip label={reportingPeriod} /> */}
            {/* <Button variant="secondary">Send activation nudge</Button> */}
            <Button>
              <Icon name="download" className="text-[18px]" />
              Export utilization CSV
            </Button>
          </>
        }
      />

      <KpiStrip />
      <FunnelCard />

      <section
        aria-label="Visit categories and care outcomes"
        className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-3"
      >
        <VisitCategoriesCard />
        <ResolutionOutcomesCard />
      </section>

      <RecommendedActions />
    </>
  )
}

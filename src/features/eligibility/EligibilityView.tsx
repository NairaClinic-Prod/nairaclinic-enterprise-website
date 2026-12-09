"use client"

import { useState } from "react"
import { DateRangeChip } from "@/components/common/DateRangeChip"
import { Icon } from "@/components/common/Icon"
import { PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { AddEmployeeSheet } from "@/features/eligibility/AddEmployeeSheet"
import { RosterTable } from "@/features/eligibility/RosterTable"
import { UsageTiers } from "@/features/eligibility/UsageTiers"
import { eligibilityHeader } from "@/data/eligibility"
import { reportingPeriod } from "@/data/navigation"

export function EligibilityView() {
  const [addOpen, setAddOpen] = useState(false)
  return (
    <>
      <PageHeader
        title={eligibilityHeader.title}
        description={eligibilityHeader.description}
        actions={
          <>
            {/* <DateRangeChip label={reportingPeriod} /> */}
            {/* <Button variant="secondary">Remind 242 unactivated</Button> */}
            <Button variant="secondary" onClick={() => setAddOpen(true)}>
              <Icon name="person_add" className="text-[18px]" />
              Add user
            </Button>
            <Button>
              <Icon name="download" className="text-[18px]" />
              Export usage CSV
            </Button>
          </>
        }
      />

      <UsageTiers />
      <RosterTable />
      <AddEmployeeSheet open={addOpen} onOpenChange={setAddOpen} />
    </>
  )
}

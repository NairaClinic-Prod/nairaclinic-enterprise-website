"use client"

import { SectionHeading } from "@/components/common/SectionHeading"
import { EmptyState } from "@/components/common/EmptyState"

export function DepartmentTable() {
  return (
    <section aria-label="Department breakdown" className="flex flex-col gap-gutter-md">
      <SectionHeading
        title="Department adoption"
        description="Enrollment, quarterly utilization, and visits across your departments"
      />
      <EmptyState
        icon="corporate_fare"
        title="No department data yet"
        text="Department breakdowns appear once your HRIS directory is connected."
      />
    </section>
  )
}

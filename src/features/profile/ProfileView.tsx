"use client"

import { PageHeader } from "@/components/common/PageHeader"
import { OrgDetailsCard } from "@/features/profile/OrgDetailsCard"
import { DepartmentsCard } from "@/features/profile/DepartmentsCard"
import { MemberCapsCard } from "@/features/profile/MemberCapsCard"
import { SecurityCard } from "@/features/profile/SecurityCard"

export function ProfileView() {
  return (
    <>
      <PageHeader
        title="Profile"
        description="Your organization, departments, spending caps and sign-in security."
      />

      <div className="grid grid-cols-1 items-start gap-gutter-lg xl:grid-cols-2">
        <div className="flex flex-col gap-gutter-lg">
          <OrgDetailsCard />
          <DepartmentsCard />
        </div>
        <div className="flex flex-col gap-gutter-lg">
          <MemberCapsCard />
          <SecurityCard />
        </div>
      </div>
    </>
  )
}

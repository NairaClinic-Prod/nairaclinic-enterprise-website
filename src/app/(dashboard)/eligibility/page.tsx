import type { Metadata } from "next"
import { EligibilityView } from "@/features/eligibility/EligibilityView"

export const metadata: Metadata = { title: "Employee Usage" }

export default function EligibilityPage() {
  return <EligibilityView />
}

import type { Lens } from "@/stores/overview-store"

export const lensOptions: { value: Lens; label: string }[] = [
  { value: "all", label: "All stakeholders" },
  { value: "hr", label: "HR & benefits" },
  { value: "finance", label: "Finance & spend" },
  { value: "leadership", label: "People leadership" },
]

export const lensCaptions: Record<Lens, string> = {
  all: "Showing combined adoption, credit balance and spend breakdown metrics",
  hr: "Highlighting employee adoption and seat eligibility",
  finance: "Highlighting credit balance, spend by service and seat eligibility",
  leadership: "Highlighting executive utilization, spend by service and employee CSAT",
}

export const overviewHeader = {
  title: "Telemedicine benefits overview",
  description:
    "Live utilization, credit balance and spend for your organization.",
}

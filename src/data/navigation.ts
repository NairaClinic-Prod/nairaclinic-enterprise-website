export type NavItem = {
  label: string
  icon: string
  href: string
  badge?: string
}

export const navItems: NavItem[] = [
  { label: "Overview", icon: "dashboard", href: "/overview" },
  { label: "Adoption & visits", icon: "monitoring", href: "/adoption-visits" },
  { label: "Eligibility", icon: "group", href: "/eligibility", badge: "48" },
  { label: "Plan & billing", icon: "receipt_long", href: "/plan-billing" },
]

export const brand = {
  name: "NairaClinic",
  tagline: "Enterprise",
}

export const planStatus = {
  tier: "Enterprise",
  status: "Active",
  sync: "Workday HRIS synced 14m ago · 2,900 eligible seats",
  renewal: "Renewal: Jan 1, 2027",
}

export const reportingPeriod = "Oct 1 – Dec 7, 2026"

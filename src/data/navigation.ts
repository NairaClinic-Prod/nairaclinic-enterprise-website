export type NavItem = {
  label: string
  icon: string
  href: string
}

export const navItems: NavItem[] = [
  { label: "Overview", icon: "dashboard", href: "/overview" },
  { label: "Adoption & visits", icon: "monitoring", href: "/adoption-visits" },
  { label: "Eligibility", icon: "group", href: "/eligibility" },
  { label: "Plan & billing", icon: "receipt_long", href: "/plan-billing" },
  { label: "Coin settings", icon: "tune", href: "/coin-settings" },
  { label: "Profile", icon: "person", href: "/profile" },
]

export const brand = {
  name: "NairaClinic",
  tagline: "Enterprise",
}

export const reportingPeriod = "Oct 1 – Dec 7, 2026"

import type { SeatFilter } from "@/stores/eligibility-store"

export const eligibilityHeader = {
  title: "Employee usage & roster",
  description:
    "Track seat activation, visit counts, and plan eligibility across 2,900 employees. Clinical details stay private under HIPAA.",
}

export const usageTiers = [
  {
    label: "Active users (1+ Q4 visit)",
    value: "1,842",
    badge: "63.5%",
    badgeTone: "success",
    detail: "3,418 total visits · 1.86 avg",
  },
  {
    label: "Activated, 0 visits yet",
    value: "768",
    badge: "26.5%",
    badgeTone: "neutral",
    detail: "App or portal ready",
  },
  {
    label: "Unactivated & pending",
    value: "290",
    badge: "48 Jan 1",
    badgeTone: "warning",
    detail: "242 invited + 48 new hires",
  },
] satisfies {
  label: string
  value: string
  badge: string
  badgeTone: "success" | "neutral" | "warning"
  detail: string
}[]

export const seatFilters: { value: SeatFilter; label: string }[] = [
  { value: "all", label: "All (2,900)" },
  { value: "Active user", label: "Active user" },
  { value: "Activated", label: "Activated only" },
  { value: "Unactivated", label: "Unactivated" },
  { value: "Pending Jan 1", label: "Pending Jan 1" },
]

export type Employee = {
  name: string
  email: string
  department: string
  location: string
  visits: number
  lastActive: string
  status: Exclude<SeatFilter, "all">
}

export const employees: Employee[] = [
  { name: "Maya Lin", email: "maya.lin@canopyfin.com", department: "Product & Engineering", location: "New York · Hybrid", visits: 4, lastActive: "Dec 5, 2026", status: "Active user" },
  { name: "David Okafor", email: "d.okafor@canopyfin.com", department: "Client Advisory", location: "Chicago · Remote", visits: 2, lastActive: "Dec 2, 2026", status: "Active user" },
  { name: "Rachel Sato", email: "rachel.sato@canopyfin.com", department: "People & Workplace", location: "Austin · Hybrid", visits: 0, lastActive: "Nov 19, 2026", status: "Activated" },
  { name: "Tomasz Kowalski", email: "t.kowalski@canopyfin.com", department: "Operations & Risk", location: "New York · Hybrid", visits: 0, lastActive: "Not activated", status: "Unactivated" },
  { name: "Elena Morales", email: "elena.morales@canopyfin.com", department: "Finance & Legal", location: "Boston · Remote", visits: 3, lastActive: "Nov 28, 2026", status: "Active user" },
  { name: "Jordan Patel", email: "j.patel@canopyfin.com", department: "Operations & Risk", location: "Austin · Hybrid", visits: 0, lastActive: "Starts Jan 1", status: "Pending Jan 1" },
  { name: "Hannah Brooks", email: "h.brooks@canopyfin.com", department: "Product & Engineering", location: "Seattle · Remote", visits: 1, lastActive: "Dec 4, 2026", status: "Active user" },
  { name: "Samir Nair", email: "s.nair@canopyfin.com", department: "Finance & Legal", location: "New York · Hybrid", visits: 0, lastActive: "Not activated", status: "Unactivated" },
]

export const rosterTotal = { employees: "2,900", page: "Page 1 of 363" }

import type { SeatFilter } from "@/stores/eligibility-store"

export const eligibilityHeader = {
  title: "Employee usage & roster",
  description:
    "Track seat activation and two-factor coverage across your staff. Clinical details stay private.",
}

export const seatFilters: { value: SeatFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "disabled", label: "Disabled" },
  { value: "pending-2fa", label: "2FA pending" },
  { value: "locked", label: "Locked" },
]


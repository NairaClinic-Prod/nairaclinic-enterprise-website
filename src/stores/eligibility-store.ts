import { create } from "zustand"

export type SeatFilter =
  | "all"
  | "active"
  | "activated"
  | "unactivated"
  | "invite-pending"

type EligibilityState = {
  seatFilter: SeatFilter
  query: string
  setSeatFilter: (filter: SeatFilter) => void
  setQuery: (query: string) => void
}

export const useEligibilityStore = create<EligibilityState>((set) => ({
  seatFilter: "all",
  query: "",
  setSeatFilter: (seatFilter) => set({ seatFilter }),
  setQuery: (query) => set({ query }),
}))

import { create } from "zustand"

export type SeatFilter =
  | "all"
  | "Active user"
  | "Activated"
  | "Unactivated"
  | "Pending Jan 1"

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

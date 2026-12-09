import { create } from "zustand"

type BillingState = {
  syncMessage: string
  topUpOpen: boolean
  syncNow: () => void
  setTopUpOpen: (open: boolean) => void
}

export const useBillingStore = create<BillingState>((set) => ({
  syncMessage: "Last synced 14m ago · Daily 02:00 ET",
  topUpOpen: false,
  syncNow: () => set({ syncMessage: "Synced just now · 2,900 seats verified" }),
  setTopUpOpen: (topUpOpen) => set({ topUpOpen }),
}))

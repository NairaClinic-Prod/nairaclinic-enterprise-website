import { create } from "zustand"

export type InvoiceFilter = "all" | "Paid" | "Scheduled"

type BillingState = {
  invoiceFilter: InvoiceFilter
  syncMessage: string
  topUpOpen: boolean
  setInvoiceFilter: (filter: InvoiceFilter) => void
  syncNow: () => void
  setTopUpOpen: (open: boolean) => void
}

export const useBillingStore = create<BillingState>((set) => ({
  invoiceFilter: "all",
  syncMessage: "Last synced 14m ago · Daily 02:00 ET",
  topUpOpen: false,
  setInvoiceFilter: (invoiceFilter) => set({ invoiceFilter }),
  syncNow: () => set({ syncMessage: "Synced just now · 2,900 seats verified" }),
  setTopUpOpen: (topUpOpen) => set({ topUpOpen }),
}))

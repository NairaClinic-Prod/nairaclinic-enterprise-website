import { create } from "zustand"

export type InvoiceFilter = "all" | "Paid" | "Scheduled"

type BillingState = {
  invoiceFilter: InvoiceFilter
  syncMessage: string
  setInvoiceFilter: (filter: InvoiceFilter) => void
  syncNow: () => void
}

export const useBillingStore = create<BillingState>((set) => ({
  invoiceFilter: "all",
  syncMessage: "Last synced 14m ago · Daily 02:00 ET",
  setInvoiceFilter: (invoiceFilter) => set({ invoiceFilter }),
  syncNow: () => set({ syncMessage: "Synced just now · 2,900 seats verified" }),
}))

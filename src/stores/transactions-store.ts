import { create } from "zustand"
import type { TransactionType } from "@/data/billing"

export type TransactionFilter = "all" | TransactionType

type TransactionsState = {
  filter: TransactionFilter
  query: string
  setFilter: (filter: TransactionFilter) => void
  setQuery: (query: string) => void
}

export const useTransactionsStore = create<TransactionsState>((set) => ({
  filter: "all",
  query: "",
  setFilter: (filter) => set({ filter }),
  setQuery: (query) => set({ query }),
}))

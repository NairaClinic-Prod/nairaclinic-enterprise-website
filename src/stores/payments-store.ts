import { create } from "zustand"

type PaymentsState = {
  addSheetOpen: boolean
  setAddSheetOpen: (open: boolean) => void
}

export const usePaymentsStore = create<PaymentsState>((set) => ({
  addSheetOpen: false,
  setAddSheetOpen: (addSheetOpen) => set({ addSheetOpen }),
}))

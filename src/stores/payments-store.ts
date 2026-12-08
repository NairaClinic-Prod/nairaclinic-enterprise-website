import { create } from "zustand"
import { initialPaymentMethods, type PaymentMethod } from "@/data/billing"

type NewCard = {
  brand: string
  last4: string
  expiry: string
  makeDefault: boolean
}

type PaymentsState = {
  methods: PaymentMethod[]
  addSheetOpen: boolean
  setAddSheetOpen: (open: boolean) => void
  addCard: (card: NewCard) => void
  setDefault: (id: string) => void
  removeMethod: (id: string) => void
}

export const usePaymentsStore = create<PaymentsState>((set) => ({
  methods: initialPaymentMethods,
  addSheetOpen: false,
  setAddSheetOpen: (addSheetOpen) => set({ addSheetOpen }),
  addCard: (card) =>
    set((state) => {
      const method: PaymentMethod = {
        id: `pm-${card.brand.toLowerCase()}-${card.last4}-${state.methods.length}`,
        kind: "card",
        brand: card.brand,
        last4: card.last4,
        detail: `Expires ${card.expiry}`,
        isDefault: card.makeDefault,
      }
      const others = card.makeDefault
        ? state.methods.map((item) => ({ ...item, isDefault: false }))
        : state.methods
      return { methods: [...others, method] }
    }),
  setDefault: (id) =>
    set((state) => ({
      methods: state.methods.map((item) => ({ ...item, isDefault: item.id === id })),
    })),
  removeMethod: (id) =>
    set((state) => ({ methods: state.methods.filter((item) => item.id !== id) })),
}))

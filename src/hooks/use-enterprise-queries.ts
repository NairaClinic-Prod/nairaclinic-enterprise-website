import { useQuery } from "@tanstack/react-query"
import { invoices, transactions } from "@/data/billing"
import { employees } from "@/data/eligibility"
import { departments } from "@/data/overview"

// returns local mock rows through react-query so the api can replace the query function later
function useMockQuery<T>(key: string, rows: T[]) {
  return useQuery({
    queryKey: ["enterprise", key],
    queryFn: async () => rows,
    initialData: rows,
    staleTime: Infinity,
  })
}

export function useDepartmentsQuery() {
  return useMockQuery("departments", departments)
}

export function useEmployeesQuery() {
  return useMockQuery("employees", employees)
}

export function useInvoicesQuery() {
  return useMockQuery("invoices", invoices)
}

export function useTransactionsQuery() {
  return useMockQuery("transactions", transactions)
}

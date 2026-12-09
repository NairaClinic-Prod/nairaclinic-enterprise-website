import type { ReactNode } from "react"
import { EnterpriseGuard } from "@/components/auth/EnterpriseGuard"

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <EnterpriseGuard>{children}</EnterpriseGuard>
}

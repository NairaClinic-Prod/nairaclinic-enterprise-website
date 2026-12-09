import type { ReactNode } from "react"
import { Sidebar } from "@/components/layout/Sidebar"
import { EnterpriseGuard } from "@/components/auth/EnterpriseGuard"

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <EnterpriseGuard>
      <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row lg:overflow-hidden">
        <Sidebar />
        <main className="min-w-0 flex-1 p-gutter-lg lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:p-page-margin">
          <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg">
            {children}
          </div>
        </main>
      </div>
    </EnterpriseGuard>
  )
}

import type { EnterpriseContract, EnterpriseInvoice } from "./enterprise-api"
import { formatNgn } from "./enterprise-credit"

function openPrintWindow(title: string, body: string) {
  const popup = window.open("", "_blank", "width=820,height=900")
  if (!popup) throw new Error("Allow pop-ups to download the statement.")
  popup.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8" /><title>${title}</title>
<style>
  body { font-family: -apple-system, "Segoe UI", sans-serif; color: #111; margin: 40px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  .muted { color: #555; font-size: 13px; }
  table { width: 100%; border-collapse: collapse; margin: 24px 0; }
  th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #ddd; font-size: 14px; }
  th { color: #555; font-weight: 600; }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  .total td { font-weight: 700; border-bottom: none; }
  .actions { margin-top: 32px; }
  .actions button { padding: 10px 20px; font-size: 14px; cursor: pointer; }
  @media print { .actions { display: none; } }
</style></head><body>${body}
<div class="actions"><button onclick="window.print()">Print / save as PDF</button></div>
<script>window.onload = () => window.print()</script></body></html>`)
  popup.document.close()
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })

export function printInvoiceStatement(contract: EnterpriseContract, invoice: EnterpriseInvoice) {
  const c = contract.contract
  const amount = invoice.amountKobo == null ? "—" : formatNgn(invoice.amountKobo)
  const paid = invoice.topupKobo >= (invoice.amountKobo ?? Number.POSITIVE_INFINITY)
  openPrintWindow(
    `${invoice.id} · ${c.title}`,
    `<h1>Invoice ${invoice.id}</h1>
    <p class="muted">${c.title} · Contract ${c.id}</p>
    <p class="muted">${contract.org.name} · ${contract.org.email}</p>
    <table>
      <tr><th>Billing period</th><td>${invoice.periodLabel}</td></tr>
      <tr><th>Seats</th><td class="num">${invoice.seats.toLocaleString("en-NG")}</td></tr>
      <tr><th>Effective PMPM</th><td class="num">${invoice.pmpmKobo == null ? "—" : formatNgn(invoice.pmpmKobo)}</td></tr>
      <tr><th>Subscription</th><td class="num">${invoice.subtotalKobo == null ? "—" : formatNgn(invoice.subtotalKobo)}</td></tr>
      <tr><th>Service fee</th><td class="num">${formatNgn(invoice.feeKobo ?? 0)}</td></tr>
      <tr><th>Received in period</th><td class="num">${formatNgn(invoice.topupKobo)}</td></tr>
      <tr class="total"><th>Amount due</th><td class="num">${amount}</td></tr>
      <tr class="total"><th>Status</th><td class="num">${paid ? "Paid" : "Scheduled"}</td></tr>
    </table>
    <p class="muted">Generated ${new Date().toLocaleDateString("en-NG", { dateStyle: "medium" })} · NairaClinic Enterprise</p>`,
  )
}

export function printContractSummary(contract: EnterpriseContract) {
  const c = contract.contract
  openPrintWindow(
    `${c.id} · ${c.title}`,
    `<h1>${c.title}</h1>
    <p class="muted">Contract ${c.id} · ${contract.org.name} · ${contract.org.email}</p>
    <table>
      <tr><th>Status</th><td>${c.status === "active" ? "Active coverage" : c.status === "locked" ? "Payment overdue" : "Suspended"}</td></tr>
      <tr><th>Covered seats</th><td class="num">${c.seats.toLocaleString("en-NG")}</td></tr>
      <tr><th>Effective PMPM</th><td class="num">${c.pmpmKobo == null ? "—" : formatNgn(c.pmpmKobo)}</td></tr>
      <tr><th>Contracted cap</th><td class="num">${c.capKobo == null ? "—" : `${Math.round(c.capKobo / 100).toLocaleString("en-NG")} credit`}</td></tr>
      <tr><th>Quarter spend to date</th><td class="num">${Math.round(c.quarterSpendKobo / 100).toLocaleString("en-NG")} credit</td></tr>
      <tr><th>Auto-renews</th><td>${fmtDate(c.renewsAt)}</td></tr>
    </table>
    <p class="muted">Generated ${new Date().toLocaleDateString("en-NG", { dateStyle: "medium" })} · NairaClinic Enterprise</p>`,
  )
}

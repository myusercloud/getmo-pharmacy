import Link from "next/link";
import { Download } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { reconcilePaymentAction } from "@/actions/admin/payments";
import { PAYMENT_STATUS_META } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status, q } = await searchParams;

  const payments = await prisma.payment.findMany({
    where: {
      ...(status ? { status: status as never } : {}),
      ...(q
        ? {
            OR: [
              { checkoutRequestId: { contains: q, mode: "insensitive" } },
              { providerReceipt: { contains: q, mode: "insensitive" } },
              { reference: { contains: q, mode: "insensitive" } },
              { order: { orderNumber: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { order: { select: { id: true, orderNumber: true } } },
  });

  return (
    <div>
      <PageHeader
        title="Transactions"
        description="Every payment attempt, verified server-side. Reconciliation queries the provider."
        actions={
          <Link href="/admin/transactions/export" className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-cream-100">
            <Download className="size-3.5" /> Export CSV
          </Link>
        }
      />

      <form className="mb-4 flex flex-wrap items-end gap-2">
        <input name="q" defaultValue={q} placeholder="Order, checkout ID or receipt" className="h-9 w-64 rounded-lg border border-ink-200 px-3 text-sm" />
        <select name="status" defaultValue={status ?? ""} className="h-9 rounded-lg border border-ink-200 px-2 text-sm">
          <option value="">All statuses</option>
          {["INITIATED", "PENDING", "SUCCESSFUL", "FAILED", "CANCELLED", "REFUNDED", "PARTIALLY_REFUNDED"].map((s) => (
            <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
          ))}
        </select>
        <button className="h-9 rounded-lg bg-ink-900 px-3 text-xs font-semibold text-white">Filter</button>
        <Link href="/admin/transactions" className="h-9 rounded-lg border border-ink-200 px-3 py-2 text-xs font-medium text-ink-600">Reset</Link>
      </form>

      <TableShell>
        <thead className="border-b border-ink-100 bg-cream-50">
          <tr><Th>Order</Th><Th>Method</Th><Th>Amount</Th><Th>Status</Th><Th>Reference</Th><Th>Date</Th><Th className="text-right">Actions</Th></tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {payments.map((p) => (
            <tr key={p.id}>
              <Td><Link href={`/admin/orders/${p.order.id}`} className="font-medium text-brand-700 hover:underline">{p.order.orderNumber}</Link></Td>
              <Td className="text-xs">{p.provider}{p.phone ? ` · ${p.phone}` : ""}</Td>
              <Td className="whitespace-nowrap">{formatKES(Number(p.amount))}</Td>
              <Td><Badge variant={PAYMENT_STATUS_META[p.status]?.variant ?? "default"}>{PAYMENT_STATUS_META[p.status]?.label ?? p.status}</Badge></Td>
              <Td className="max-w-48">
                <span className="block truncate text-[11px] text-ink-500">{p.checkoutRequestId ?? p.reference ?? "—"}</span>
                {p.providerReceipt && <span className="block text-[11px] text-emerald-600">Receipt: {p.providerReceipt}</span>}
                {p.failureReason && <span className="block text-[11px] text-red-500">{p.failureReason}</span>}
              </Td>
              <Td className="text-xs text-ink-400">{formatDateTime(p.createdAt)}</Td>
              <Td className="text-right">
                {p.status !== "SUCCESSFUL" && p.checkoutRequestId ? (
                  <ActionButton action={reconcilePaymentAction} id={p.id} variant="brand">Verify status</ActionButton>
                ) : (
                  <span className="text-[11px] text-ink-400">—</span>
                )}
              </Td>
            </tr>
          ))}
          {payments.length === 0 && <tr><Td className="py-10 text-center text-ink-500">No transactions found.</Td></tr>}
        </tbody>
      </TableShell>
      <p className="mt-3 text-[11px] text-ink-400">
        There is deliberately no button to manually mark a payment successful. “Verify status” calls the provider and only updates a transaction if the provider confirms it.
      </p>
    </div>
  );
}

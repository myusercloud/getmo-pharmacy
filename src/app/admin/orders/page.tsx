import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; payment?: string; q?: string }>;
}) {
  const { status, payment, q } = await searchParams;
  const validStatus = status && status in ORDER_STATUS_META ? status : undefined;
  const validPayment =
    payment && payment in PAYMENT_STATUS_META ? payment : undefined;

  const orders = await prisma.order.findMany({
    where: {
      ...(validStatus ? { status: validStatus as never } : {}),
      ...(validPayment ? { paymentStatus: validPayment as never } : {}),
      ...(q
        ? {
            OR: [
              { orderNumber: { contains: q, mode: "insensitive" } },
              { customerName: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { _count: { select: { items: true } } },
  });

  return (
    <div>
      <PageHeader title="Orders" description="Review, fulfil and track every order." />

      <form className="mb-4 flex flex-wrap items-end gap-2">
        <div className="relative">
          <input name="q" defaultValue={q} placeholder="Order no, name or phone" className="h-9 w-56 rounded-lg border border-ink-200 px-3 text-sm" />
        </div>
        <select name="status" defaultValue={status ?? ""} className="h-9 rounded-lg border border-ink-200 px-2 text-sm">
          <option value="">All statuses</option>
          {Object.keys(ORDER_STATUS_META).map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>
          ))}
        </select>
        <select name="payment" defaultValue={payment ?? ""} className="h-9 rounded-lg border border-ink-200 px-2 text-sm">
          <option value="">All payments</option>
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        <button className="h-9 rounded-lg bg-ink-900 px-3 text-xs font-semibold text-white">Filter</button>
        <Link href="/admin/orders" className="h-9 rounded-lg border border-ink-200 px-3 py-2 text-xs font-medium text-ink-600">Reset</Link>
      </form>

      <TableShell>
        <thead className="border-b border-ink-100 bg-cream-50">
          <tr><Th>Order</Th><Th>Customer</Th><Th>Items</Th><Th>Total</Th><Th>Payment</Th><Th>Status</Th><Th>Date</Th></tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {orders.map((o) => (
            <tr key={o.id}>
              <Td>
                <Link href={`/admin/orders/${o.id}`} className="font-medium text-brand-700 hover:underline">{o.orderNumber}</Link>
              </Td>
              <Td className="text-xs"><span className="block text-ink-800">{o.customerName}</span><span className="text-ink-400">{o.phone}</span></Td>
              <Td>{o._count.items}</Td>
              <Td className="whitespace-nowrap">{formatKES(Number(o.total))}</Td>
              <Td><Badge variant={PAYMENT_STATUS_META[o.paymentStatus]?.variant ?? "default"}>{PAYMENT_STATUS_META[o.paymentStatus]?.label ?? o.paymentStatus}</Badge></Td>
              <Td><Badge variant={ORDER_STATUS_META[o.status]?.variant ?? "default"}>{ORDER_STATUS_META[o.status]?.label ?? o.status}</Badge></Td>
              <Td className="text-xs text-ink-400">{formatDateTime(o.createdAt)}</Td>
            </tr>
          ))}
          {orders.length === 0 && <tr><Td className="py-10 text-center text-ink-500">No orders found.</Td></tr>}
        </tbody>
      </TableShell>
    </div>
  );
}

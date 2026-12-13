import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, Printer } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/admin/ui";
import { OrderStatusForm, OrderNoteForm, RefundForm } from "@/components/admin/admin-forms";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "asc" }, include: { changedBy: { select: { name: true } } } },
      payments: { orderBy: { createdAt: "desc" } },
      delivery: true,
      prescription: { select: { id: true, status: true, fileName: true } },
      user: { select: { id: true, name: true, email: true } },
      refunds: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!order) notFound();

  return (
    <div>
      <div className="mb-2">
        <Link href="/admin/orders" className="text-xs font-medium text-ink-500 hover:text-ink-800">← Back to orders</Link>
      </div>
      <PageHeader
        title={order.orderNumber}
        description={`Placed ${formatDateTime(order.createdAt)} · ${order.email}`}
        actions={
          <Link href={`/admin/orders/${order.id}/invoice`} className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-cream-100">
            <Printer className="size-3.5" /> Invoice
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Badge variant={ORDER_STATUS_META[order.status]?.variant ?? "default"}>{ORDER_STATUS_META[order.status]?.label ?? order.status}</Badge>
        <Badge variant={PAYMENT_STATUS_META[order.paymentStatus]?.variant ?? "default"}>{PAYMENT_STATUS_META[order.paymentStatus]?.label ?? order.paymentStatus}</Badge>
        <Badge variant="default">{order.paymentMethod.replaceAll("_", " ")}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="rounded-xl border border-ink-100 bg-white">
            <h2 className="border-b border-ink-100 px-4 py-3 text-sm font-semibold text-ink-900">Items</h2>
            <ul className="divide-y divide-ink-100">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink-800">{i.productName}</p>
                    <p className="text-xs text-ink-400">{i.sku} · Qty {i.quantity} · {formatKES(Number(i.unitPrice))}{i.requiresPrescription ? " · Rx" : ""}</p>
                  </div>
                  <span className="font-semibold">{formatKES(Number(i.lineTotal))}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-ink-100 px-4 py-3 text-sm">
              <div className="flex justify-between"><dt className="text-ink-500">Subtotal</dt><dd>{formatKES(Number(order.subtotal))}</dd></div>
              {Number(order.discount) > 0 && <div className="flex justify-between text-emerald-600"><dt>Discount {order.couponCode ? `(${order.couponCode})` : ""}</dt><dd>−{formatKES(Number(order.discount))}</dd></div>}
              <div className="flex justify-between"><dt className="text-ink-500">Delivery</dt><dd>{Number(order.deliveryFee) === 0 ? "Free" : formatKES(Number(order.deliveryFee))}</dd></div>
              <div className="flex justify-between border-t border-ink-100 pt-2 text-base font-bold"><dt>Total</dt><dd>{formatKES(Number(order.total))}</dd></div>
            </dl>
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-ink-900">Timeline</h2>
            <ol className="mt-3 space-y-3">
              {order.statusHistory.map((h) => (
                <li key={h.id} className="flex gap-3 text-sm">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-400" />
                  <div>
                    <p className="font-medium text-ink-800">{ORDER_STATUS_META[h.toStatus]?.label ?? h.toStatus}</p>
                    {h.note && <p className="text-xs text-ink-500">{h.note}</p>}
                    <p className="text-[11px] text-ink-400">{formatDateTime(h.createdAt)}{h.changedBy ? ` · ${h.changedBy.name}` : ""}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-ink-900">Payments</h2>
            <div className="mt-3 space-y-2">
              {order.payments.map((p) => (
                <div key={p.id} className="rounded-lg border border-ink-100 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-ink-800">{formatKES(Number(p.amount))} · {p.provider}</span>
                    <Badge variant={PAYMENT_STATUS_META[p.status]?.variant ?? "default"}>{PAYMENT_STATUS_META[p.status]?.label ?? p.status}</Badge>
                  </div>
                  <p className="mt-1 text-ink-500">{p.checkoutRequestId ? `Checkout: ${p.checkoutRequestId}` : "No M-Pesa reference"}{p.providerReceipt ? ` · Receipt ${p.providerReceipt}` : ""}</p>
                  <Link href="/admin/transactions" className="mt-1 inline-block font-semibold text-brand-700 hover:underline">Open transactions →</Link>
                </div>
              ))}
              {order.payments.length === 0 && <p className="text-sm text-ink-500">No payments recorded.</p>}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-ink-900">Customer</h2>
            <div className="mt-2 text-sm text-ink-600">
              <p className="font-medium text-ink-800">{order.customerName}</p>
              <p>{order.phone}</p>
              <p>{order.email}</p>
              {order.user && <Link href={`/admin/customers/${order.user.id}`} className="mt-1 inline-block text-xs font-semibold text-brand-700 hover:underline">View customer →</Link>}
            </div>
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-ink-900">Delivery</h2>
            <div className="mt-2 text-sm text-ink-600">
              <p>{order.address}</p>
              <p>{order.town}, {order.county}</p>
              {order.deliveryInstructions && <p className="mt-1 text-xs text-ink-500">Note: {order.deliveryInstructions}</p>}
              {order.delivery && <p className="mt-1 text-xs">Status: {order.delivery.status.replaceAll("_", " ").toLowerCase()}</p>}
            </div>
          </section>

          {order.prescription && (
            <section className="rounded-xl border border-ink-100 bg-white p-4">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-900"><FileText className="size-4" /> Prescription</h2>
              <p className="mt-2 text-sm text-ink-600">{order.prescription.fileName}</p>
              <p className="text-xs text-ink-500">Status: {order.prescription.status.replaceAll("_", " ").toLowerCase()}</p>
              <Link href={`/admin/prescriptions/${order.prescription.id}`} className="mt-1 inline-block text-xs font-semibold text-brand-700 hover:underline">Review prescription →</Link>
            </section>
          )}

          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-ink-900">Update status</h2>
            <OrderStatusForm orderId={order.id} currentStatus={order.status} />
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-ink-900">Internal notes</h2>
            <OrderNoteForm orderId={order.id} note={order.internalNotes} />
          </section>

          {order.paymentStatus === "PAID" && (
            <section className="rounded-xl border border-ink-100 bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold text-ink-900">Refunds</h2>
              {order.refunds.length > 0 && (
                <ul className="mb-3 space-y-1 text-xs text-ink-600">
                  {order.refunds.map((r) => (
                    <li key={r.id}>{formatKES(Number(r.amount))} · {r.status} · {r.reason}</li>
                  ))}
                </ul>
              )}
              <RefundForm orderId={order.id} max={Number(order.total)} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle, Truck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "@/lib/status";

export const metadata: Metadata = {
  title: "Order details",
  robots: { index: false, follow: false },
};

const FLOW = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_DISPATCH",
  "DISPATCHED",
  "DELIVERED",
];

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const user = await requireUser();
  const order = await prisma.order.findFirst({
    where: { orderNumber, userId: user.id },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "desc" } },
      delivery: true,
      prescription: { select: { status: true } },
    },
  });
  if (!order) notFound();

  const currentIdx = FLOW.indexOf(order.status);
  const isCancelled = order.status === "CANCELLED" || order.status === "RETURNED";

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Order</p>
          <h1 className="display mt-1 text-2xl font-semibold text-ink-900 sm:text-3xl">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-ink-500">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <Badge variant={ORDER_STATUS_META[order.status]?.variant ?? "default"}>
            {ORDER_STATUS_META[order.status]?.label ?? order.status}
          </Badge>
          <Badge variant={PAYMENT_STATUS_META[order.paymentStatus]?.variant ?? "default"}>
            {PAYMENT_STATUS_META[order.paymentStatus]?.label ?? order.paymentStatus}
          </Badge>
        </div>
      </div>

      {!isCancelled && (
        <div className="mt-6 rounded-xl border border-ink-100 bg-white p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-900">
            <Truck className="size-4 text-brand-600" /> Order progress
          </h2>
          <ol className="grid gap-3 sm:grid-cols-6">
            {FLOW.map((s, i) => {
              const done = currentIdx >= i;
              return (
                <li key={s} className="flex items-center gap-2 sm:flex-col sm:text-center">
                  {done ? (
                    <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="size-5 shrink-0 text-ink-200" />
                  )}
                  <span className={done ? "text-xs font-medium text-ink-800" : "text-xs text-ink-400"}>
                    {ORDER_STATUS_META[s]?.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-xl border border-ink-100 bg-white">
            <h2 className="border-b border-ink-100 px-4 py-3 text-sm font-semibold text-ink-900">Items</h2>
            <ul className="divide-y divide-ink-100">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-800">{i.productName}</p>
                    <p className="text-xs text-ink-400">Qty {i.quantity} · {formatKES(Number(i.unitPrice))}</p>
                    {i.requiresPrescription && (
                      <span className="text-[11px] font-medium text-brand-700">Prescription item</span>
                    )}
                  </div>
                  <span className="text-sm font-semibold text-ink-900">{formatKES(Number(i.lineTotal))}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-ink-100 px-4 py-3 text-sm">
              <div className="flex justify-between"><dt className="text-ink-500">Subtotal</dt><dd>{formatKES(Number(order.subtotal))}</dd></div>
              {Number(order.discount) > 0 && (
                <div className="flex justify-between text-emerald-600"><dt>Discount</dt><dd>−{formatKES(Number(order.discount))}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-ink-500">Delivery</dt><dd>{Number(order.deliveryFee) === 0 ? "Free" : formatKES(Number(order.deliveryFee))}</dd></div>
              <div className="flex justify-between border-t border-ink-100 pt-2 text-base font-bold"><dt>Total</dt><dd>{formatKES(Number(order.total))}</dd></div>
            </dl>
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-ink-900">Activity</h2>
            <ol className="mt-3 space-y-3">
              {order.statusHistory.map((h) => (
                <li key={h.id} className="flex gap-3 text-sm">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-400" />
                  <div>
                    <p className="font-medium text-ink-800">
                      {ORDER_STATUS_META[h.toStatus]?.label ?? h.toStatus}
                    </p>
                    {h.note && <p className="text-xs text-ink-500">{h.note}</p>}
                    <p className="text-[11px] text-ink-400">{formatDateTime(h.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-ink-900">Delivery address</h2>
            <div className="mt-2 text-sm text-ink-600">
              <p className="font-medium text-ink-800">{order.customerName}</p>
              <p>{order.phone}</p>
              <p>{order.address}</p>
              <p>{order.town}, {order.county}</p>
              {order.deliveryInstructions && (
                <p className="mt-1 text-xs text-ink-500">Note: {order.deliveryInstructions}</p>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-ink-900">Payment</h2>
            <p className="mt-2 text-sm text-ink-600">{order.paymentMethod.replaceAll("_", " ")}</p>
            {order.payments[0] && (
              <div className="mt-2 space-y-1 text-xs text-ink-500">
                <p>Status: {PAYMENT_STATUS_META[order.payments[0].status]?.label ?? order.payments[0].status}</p>
                {order.payments[0].providerReceipt && <p>Receipt: {order.payments[0].providerReceipt}</p>}
                {order.payments[0].failureReason && <p className="text-red-600">{order.payments[0].failureReason}</p>}
              </div>
            )}
          </section>

          {order.prescription && (
            <section className="rounded-xl border border-ink-100 bg-white p-4">
              <h2 className="text-sm font-semibold text-ink-900">Prescription</h2>
              <p className="mt-2 text-sm text-ink-600">
                Status: {order.prescription.status.replaceAll("_", " ").toLowerCase()}
              </p>
              <Link href="/account/prescriptions" className="mt-1 inline-block text-xs font-semibold text-brand-700 hover:underline">
                View prescriptions →
              </Link>
            </section>
          )}

          <Link href="/contact" className="block rounded-xl border border-ink-100 bg-white p-4 text-sm font-medium text-brand-700 hover:border-brand-200">
            Need help with this order? Contact support →
          </Link>
        </div>
      </div>
    </div>
  );
}

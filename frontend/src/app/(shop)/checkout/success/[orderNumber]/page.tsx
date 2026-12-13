import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import {
  CheckCircle2,
  Clock,
  FileText,
  Package,
  Smartphone,
  Truck,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { formatKES } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OrderStatusPoller } from "@/components/shop/order-status-poller";
import { Confetti } from "@/components/ui/confetti";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false, follow: false },
};

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      delivery: true,
    },
  });
  if (!order) notFound();

  const [user, store] = await Promise.all([getCurrentUser(), cookies()]);
  const allowedBySession = user && (isStaff(user.role) || order.userId === user.id);
  const allowedByCookie = store.get("getmo_last_order")?.value === orderNumber;
  if (!allowedBySession && !allowedByCookie) notFound();

  const payment = order.payments[0];
  const isPaid = order.paymentStatus === "PAID";
  const isFailed = order.paymentStatus === "FAILED";
  const isPending = order.paymentStatus === "PENDING";

  return (
    <div className="container-page max-w-3xl py-10">
      <div className="relative overflow-hidden rounded-2xl border border-ink-100 bg-white p-6 sm:p-8">
        {!isFailed && <Confetti />}
        <div className="flex items-start gap-4">
          <span
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-full",
              isPaid
                ? "bg-emerald-100 text-emerald-700"
                : isFailed
                  ? "bg-red-100 text-red-700"
                  : "bg-amber-100 text-amber-700",
            )}
          >
            {isPaid ? (
              <CheckCircle2 className="size-6" />
            ) : isFailed ? (
              <Clock className="size-6" />
            ) : (
              <Smartphone className="size-6" />
            )}
          </span>
          <div>
            <p className="eyebrow">Order {order.orderNumber}</p>
            <h1 className="display mt-1 text-2xl font-semibold text-ink-900 sm:text-3xl">
              {isPaid
                ? "Payment received — thank you!"
                : isFailed
                  ? "We couldn't confirm your payment"
                  : "Order placed — payment pending"}
            </h1>
            <p className="mt-2 text-sm text-ink-500">
              {isPaid &&
                "Your order is confirmed and is being prepared by our pharmacy team."}
              {isPending &&
                "If you chose M-Pesa, approve the prompt on your phone. This page updates once payment is confirmed."}
              {isFailed &&
                "You have not been charged. Please contact support or try the order again with a valid M-Pesa number."}
            </p>
          </div>
        </div>

        {isPending && payment?.phone && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <p className="font-medium">Awaiting M-Pesa confirmation</p>
            <p className="mt-1 text-xs leading-relaxed">
              A payment prompt was sent to {payment.phone}. Enter your M-Pesa PIN to
              authorise {formatKES(Number(order.total))}. Payments are confirmed
              securely by Safaricom — never share your PIN with anyone.
            </p>
          </div>
        )}

        <OrderStatusPoller
          orderNumber={order.orderNumber}
          paymentStatus={order.paymentStatus}
        />

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { icon: Package, label: "Order status", value: order.status.replaceAll("_", " ") },
            { icon: Truck, label: "Delivery", value: `${order.town}, ${order.county}` },
            { icon: FileText, label: "Payment", value: order.paymentStatus.replaceAll("_", " ") },
          ].map((s) => (
            <div key={s.label} className="rounded-lg border border-ink-100 p-3">
              <s.icon className="size-4 text-brand-600" />
              <p className="mt-2 text-[11px] uppercase tracking-wide text-ink-400">{s.label}</p>
              <p className="text-sm font-semibold capitalize text-ink-900">{s.value.toLowerCase()}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-ink-100">
          <div className="border-b border-ink-100 px-4 py-3 text-sm font-semibold text-ink-900">
            Items
          </div>
          <ul className="divide-y divide-ink-100">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink-800">{i.productName}</span>
                  <span className="text-xs text-ink-400">Qty {i.quantity}</span>
                </span>
                <span className="font-semibold text-ink-900">{formatKES(Number(i.lineTotal))}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-ink-100 px-4 py-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-500">Subtotal</dt>
              <dd>{formatKES(Number(order.subtotal))}</dd>
            </div>
            {Number(order.discount) > 0 && (
              <div className="flex justify-between text-emerald-600">
                <dt>Discount</dt>
                <dd>−{formatKES(Number(order.discount))}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-500">Delivery</dt>
              <dd>{Number(order.deliveryFee) === 0 ? "Free" : formatKES(Number(order.deliveryFee))}</dd>
            </div>
            <div className="flex justify-between border-t border-ink-100 pt-2 text-base font-bold">
              <dt>Total</dt>
              <dd>{formatKES(Number(order.total))}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/products" className={buttonVariants()}>
            Continue shopping
          </Link>
          {user ? (
            <Link href="/account/orders" className={buttonVariants({ variant: "outline" })}>
              View my orders
            </Link>
          ) : (
            <Link href="/register" className={buttonVariants({ variant: "outline" })}>
              Create an account
            </Link>
          )}
          <Link href="/contact" className={buttonVariants({ variant: "ghost" })}>
            Need help?
          </Link>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-ink-100 bg-cream-50 p-4 text-xs text-ink-500">
        <span>Order reference: <strong className="text-ink-800">{order.orderNumber}</strong></span>
        <Badge variant={isPaid ? "success" : isFailed ? "danger" : "warning"}>
          {order.paymentStatus.replaceAll("_", " ")}
        </Badge>
      </div>
    </div>
  );
}

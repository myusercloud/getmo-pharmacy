import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { PrintButton } from "@/components/admin/print-button";

export const dynamic = "force-dynamic";

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, payments: { where: { status: "SUCCESSFUL" }, take: 1 } },
  });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link href={`/admin/orders/${id}`} className="text-xs font-medium text-ink-500 hover:text-ink-800">← Back to order</Link>
        <PrintButton />
      </div>

      <div className="rounded-xl border border-ink-100 bg-white p-8 print:rounded-none print:border-0 print:p-0">
        <div className="flex items-start justify-between gap-6 border-b border-ink-100 pb-6">
          <div>
            <p className="display text-2xl font-black text-brand-900">getmo</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-ink-400">Homecare Pharmacy</p>
            <div className="mt-3 text-xs text-ink-500">
              <p>{siteConfig.supportPhone}</p>
              <p>{siteConfig.supportEmail}</p>
              <p>{siteConfig.address.locality}, {siteConfig.address.region}, Kenya</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-ink-900">INVOICE</p>
            <p className="text-sm font-semibold text-ink-700">{order.orderNumber}</p>
            <p className="mt-1 text-xs text-ink-500">{formatDateTime(order.createdAt)}</p>
            <p className="mt-1 text-xs text-ink-500">Payment: {order.paymentMethod.replaceAll("_", " ")}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 py-6 text-xs">
          <div>
            <p className="font-semibold uppercase tracking-wide text-ink-400">Billed to</p>
            <p className="mt-1 font-semibold text-ink-900">{order.customerName}</p>
            <p className="text-ink-600">{order.email}</p>
            <p className="text-ink-600">{order.phone}</p>
          </div>
          <div>
            <p className="font-semibold uppercase tracking-wide text-ink-400">Deliver to</p>
            <p className="text-ink-600">{order.address}</p>
            <p className="text-ink-600">{order.town}, {order.county}</p>
          </div>
        </div>

        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-ink-100 bg-cream-50">
              <th className="px-2 py-2 text-left text-xs font-semibold text-ink-600">Item</th>
              <th className="px-2 py-2 text-right text-xs font-semibold text-ink-600">Qty</th>
              <th className="px-2 py-2 text-right text-xs font-semibold text-ink-600">Unit</th>
              <th className="px-2 py-2 text-right text-xs font-semibold text-ink-600">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.id} className="border-b border-ink-100">
                <td className="px-2 py-2 text-ink-800">{i.productName}<span className="block text-[10px] text-ink-400">{i.sku}</span></td>
                <td className="px-2 py-2 text-right text-ink-700">{i.quantity}</td>
                <td className="px-2 py-2 text-right text-ink-700">{formatKES(Number(i.unitPrice))}</td>
                <td className="px-2 py-2 text-right font-medium text-ink-900">{formatKES(Number(i.lineTotal))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto mt-4 w-64 space-y-1.5 text-sm">
          <div className="flex justify-between"><span className="text-ink-500">Subtotal</span><span>{formatKES(Number(order.subtotal))}</span></div>
          {Number(order.discount) > 0 && <div className="flex justify-between"><span className="text-ink-500">Discount</span><span>−{formatKES(Number(order.discount))}</span></div>}
          <div className="flex justify-between"><span className="text-ink-500">Delivery</span><span>{Number(order.deliveryFee) === 0 ? "Free" : formatKES(Number(order.deliveryFee))}</span></div>
          <div className="flex justify-between border-t border-ink-100 pt-1.5 text-base font-bold"><span>Total</span><span>{formatKES(Number(order.total))}</span></div>
          <p className="pt-1 text-xs text-ink-500">Status: {order.paymentStatus.replaceAll("_", " ")}</p>
          {order.payments[0]?.providerReceipt && <p className="text-xs text-ink-500">M-Pesa receipt: {order.payments[0].providerReceipt}</p>}
        </div>

        <p className="mt-8 border-t border-ink-100 pt-4 text-[10px] leading-relaxed text-ink-400">
          This invoice was generated electronically. Prescription-only medicines are dispensed after pharmacist verification. Prices in Kenya Shillings (KES).
        </p>
      </div>
    </div>
  );
}

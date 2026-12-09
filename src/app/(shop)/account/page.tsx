import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bell, FileText, Heart, MapPin, Package } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_META, PRESCRIPTION_STATUS_META } from "@/lib/status";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

export default async function AccountOverviewPage() {
  const user = await requireUser();
  const [orders, prescriptions, unread, wishlistCount, addressCount] =
    await Promise.all([
      prisma.order.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 4,
        include: { _count: { select: { items: true } } },
      }),
      prisma.prescription.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, status: true, createdAt: true, fileName: true },
      }),
      prisma.notification.count({ where: { userId: user.id, isRead: false } }),
      prisma.wishlistItem.count({ where: { wishlist: { userId: user.id } } }),
      prisma.address.count({ where: { userId: user.id } }),
    ]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="display mt-1 text-3xl font-semibold text-ink-900">
            Hello, {user.name.split(" ")[0]}
          </h1>
        </div>
        <Link href="/products" className="text-sm font-semibold text-brand-700 hover:underline">
          Continue shopping →
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Package, label: "Orders", value: orders.length, href: "/account/orders" },
          { icon: FileText, label: "Prescriptions", value: prescriptions.length, href: "/account/prescriptions" },
          { icon: Heart, label: "Wishlist", value: wishlistCount, href: "/account/wishlist" },
          { icon: MapPin, label: "Addresses", value: addressCount, href: "/account/addresses" },
        ].map((s) => (
          <Link key={s.label} href={s.href} className="rounded-xl border border-ink-100 bg-white p-4 transition hover:border-brand-200 hover:shadow-soft">
            <div className="flex items-center justify-between">
              <span className="flex size-9 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <s.icon className="size-4" />
              </span>
              <ArrowRight className="size-4 text-ink-300" />
            </div>
            <p className="mt-3 text-2xl font-bold text-ink-900">{s.value}</p>
            <p className="text-xs text-ink-500">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-900">Recent orders</h2>
            <Link href="/account/orders" className="text-xs font-semibold text-brand-700 hover:underline">View all</Link>
          </div>
          {orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ink-200 bg-white p-6 text-sm text-ink-500">
              You haven&apos;t placed an order yet.{" "}
              <Link href="/products" className="font-semibold text-brand-700 hover:underline">Start shopping</Link>
            </div>
          ) : (
            <ul className="space-y-2">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/account/orders/${o.orderNumber}`} className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-white p-4 hover:border-brand-200">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink-900">{o.orderNumber}</p>
                      <p className="text-xs text-ink-500">
                        {formatDate(o.createdAt)} · {o._count.items} item{o._count.items === 1 ? "" : "s"} · {formatKES(Number(o.total))}
                      </p>
                    </div>
                    <Badge variant={ORDER_STATUS_META[o.status]?.variant ?? "default"}>
                      {ORDER_STATUS_META[o.status]?.label ?? o.status}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-900">Prescriptions</h2>
            <Link href="/account/prescriptions" className="text-xs font-semibold text-brand-700 hover:underline">View all</Link>
          </div>
          {prescriptions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ink-200 bg-white p-6 text-sm text-ink-500">
              No prescriptions submitted.{" "}
              <Link href="/prescriptions/upload" className="font-semibold text-brand-700 hover:underline">Upload one</Link>
            </div>
          ) : (
            <ul className="space-y-2">
              {prescriptions.map((p) => (
                <li key={p.id} className="rounded-xl border border-ink-100 bg-white p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-ink-700">{p.fileName}</span>
                    <Badge variant={PRESCRIPTION_STATUS_META[p.status]?.variant ?? "default"}>
                      {PRESCRIPTION_STATUS_META[p.status]?.label ?? p.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-400">{formatDate(p.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}

          <Link href="/account/notifications" className="mt-4 flex items-center justify-between rounded-xl border border-ink-100 bg-white p-3.5 text-sm hover:border-brand-200">
            <span className="flex items-center gap-2 text-ink-700">
              <Bell className="size-4 text-brand-600" /> Notifications
            </span>
            {unread > 0 ? (
              <span className="rounded-full bg-brand-700 px-2 py-0.5 text-[10px] font-bold text-white">{unread}</span>
            ) : (
              <span className="text-xs text-ink-400">All read</span>
            )}
          </Link>
        </section>
      </div>
    </div>
  );
}

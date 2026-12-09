import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { buttonVariants } from "@/components/ui/button";
import { ORDER_STATUS_META } from "@/lib/status";

export const metadata: Metadata = {
  title: "My orders",
  robots: { index: false, follow: false },
};

export default async function OrdersPage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { items: true } },
      items: { take: 3, select: { productName: true } },
    },
  });

  return (
    <div>
      <h1 className="display text-3xl font-semibold text-ink-900">My orders</h1>
      <p className="mt-1.5 text-sm text-ink-500">Track and review your purchases.</p>

      <div className="mt-6">
        {orders.length === 0 ? (
          <EmptyState
            icon={<Package className="size-6" />}
            title="No orders yet"
            description="When you place an order it will appear here with live status updates."
            action={<Link href="/products" className={buttonVariants()}>Start shopping</Link>}
          />
        ) : (
          <ul className="space-y-3">
            {orders.map((o) => (
              <li key={o.id} className="rounded-xl border border-ink-100 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-ink-900">{o.orderNumber}</p>
                      <Badge variant={ORDER_STATUS_META[o.status]?.variant ?? "default"}>
                        {ORDER_STATUS_META[o.status]?.label ?? o.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-500">
                      Placed {formatDate(o.createdAt)} · {o._count.items} item{o._count.items === 1 ? "" : "s"}
                    </p>
                    <p className="mt-2 line-clamp-1 text-xs text-ink-400">
                      {o.items.map((i) => i.productName).join(", ")}
                      {o._count.items > 3 ? "…" : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-ink-900">{formatKES(Number(o.total))}</p>
                    <Link
                      href={`/account/orders/${o.orderNumber}`}
                      className="mt-1 inline-block text-xs font-semibold text-brand-700 hover:underline"
                    >
                      View details →
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

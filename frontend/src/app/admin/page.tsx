import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Clock,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { StatCard, SimpleBars, PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start7 = new Date(startOfToday.getTime() - 6 * 86400000);

  const [
    paidOrders,
    todayPaid,
    totalOrders,
    statusCounts,
    pendingPayments,
    lowStock,
    customerCount,
    recentOrders,
    recentPayments,
    weekOrders,
  ] = await Promise.all([
    prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: "PAID" } }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { paymentStatus: "PAID", createdAt: { gte: startOfToday } },
    }),
    prisma.order.count(),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.count({ where: { paymentStatus: "PENDING" } }),
    prisma.product.findMany({
      where: { isActive: true, deletedAt: null },
      select: { id: true, name: true, stockQuantity: true, lowStockThreshold: true, sku: true },
      orderBy: { stockQuantity: "asc" },
      take: 100,
    }).then((all) => all.filter((p) => p.stockQuantity <= p.lowStockThreshold).slice(0, 6)),
    prisma.user.count({ where: { role: "CUSTOMER", deletedAt: null } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        total: true,
        status: true,
        paymentStatus: true,
        createdAt: true,
      },
    }),
    prisma.payment.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { order: { select: { orderNumber: true } } },
    }),
    prisma.order.findMany({
      where: { paymentStatus: "PAID", createdAt: { gte: start7 } },
      select: { createdAt: true, total: true },
    }),
  ]);

  const countByStatus = new Map(statusCounts.map((s) => [s.status, s._count._all]));
  const totalSales = Number(paidOrders._sum.total ?? 0);
  const todaySales = Number(todayPaid._sum.total ?? 0);
  const pendingOrders = countByStatus.get("PENDING") ?? 0;
  const processing =
    (countByStatus.get("CONFIRMED") ?? 0) +
    (countByStatus.get("PROCESSING") ?? 0) +
    (countByStatus.get("READY_FOR_DISPATCH") ?? 0);
  const completed = countByStatus.get("DELIVERED") ?? 0;
  const cancelled = countByStatus.get("CANCELLED") ?? 0;

  const chart = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start7.getTime() + i * 86400000);
    const value = weekOrders
      .filter((o) => o.createdAt >= day && o.createdAt < new Date(day.getTime() + 86400000))
      .reduce((s, o) => s + Number(o.total), 0);
    return {
      label: day.toLocaleDateString("en-KE", { weekday: "short" }),
      value: Math.round(value),
    };
  });

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Live performance across sales, orders and pharmacy operations."
        actions={
          <Link href="/admin/orders" className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-800">
            Manage orders <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total sales" value={formatKES(totalSales)} hint="Paid orders" icon={<Banknote className="size-4" />} tone="success" />
        <StatCard label="Today's sales" value={formatKES(todaySales)} hint="Paid today" icon={<TrendingUp className="size-4" />} tone="brand" />
        <StatCard label="Total orders" value={totalOrders} hint={`${pendingOrders} pending`} icon={<ShoppingCart className="size-4" />} />
        <StatCard label="Customers" value={customerCount} hint="Registered accounts" icon={<Users className="size-4" />} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Processing" value={processing} hint="Confirmed & in progress" icon={<Package className="size-4" />} tone="brand" />
        <StatCard label="Completed" value={completed} hint="Delivered" icon={<Package className="size-4" />} tone="success" />
        <StatCard label="Pending payments" value={pendingPayments} hint="Awaiting confirmation" icon={<Clock className="size-4" />} tone="warning" />
        <StatCard label="Cancelled" value={cancelled} hint="Cancelled orders" icon={<AlertTriangle className="size-4" />} tone="danger" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-xl border border-ink-100 bg-white p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-900">Sales — last 7 days</h2>
            <span className="text-xs text-ink-400">Paid orders</span>
          </div>
          <SimpleBars data={chart} />
        </section>

        <section className="rounded-xl border border-ink-100 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-900">Low stock</h2>
            <Link href="/admin/inventory" className="text-xs font-semibold text-brand-700 hover:underline">Manage</Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-ink-500">All products are above their low-stock threshold.</p>
          ) : (
            <ul className="space-y-2.5">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate text-ink-700">{p.name}</span>
                  <Badge variant={p.stockQuantity === 0 ? "danger" : "warning"}>{p.stockQuantity} left</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-900">Recent orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-brand-700 hover:underline">View all</Link>
          </div>
          <TableShell>
            <thead className="border-b border-ink-100 bg-cream-50">
              <tr>
                <Th>Order</Th>
                <Th>Total</Th>
                <Th>Status</Th>
                <Th>Placed</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {recentOrders.map((o) => (
                <tr key={o.id}>
                  <Td>
                    <Link href={`/admin/orders/${o.id}`} className="font-medium text-brand-700 hover:underline">
                      {o.orderNumber}
                    </Link>
                    <p className="text-[11px] text-ink-400">{o.customerName}</p>
                  </Td>
                  <Td>{formatKES(Number(o.total))}</Td>
                  <Td>
                    <Badge variant={ORDER_STATUS_META[o.status]?.variant ?? "default"}>
                      {ORDER_STATUS_META[o.status]?.label ?? o.status}
                    </Badge>
                  </Td>
                  <Td className="text-xs text-ink-400">{formatDateTime(o.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-900">Recent transactions</h2>
            <Link href="/admin/transactions" className="text-xs font-semibold text-brand-700 hover:underline">View all</Link>
          </div>
          <TableShell>
            <thead className="border-b border-ink-100 bg-cream-50">
              <tr>
                <Th>Order</Th>
                <Th>Amount</Th>
                <Th>Status</Th>
                <Th>Date</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {recentPayments.map((p) => (
                <tr key={p.id}>
                  <Td className="font-medium text-ink-800">{p.order.orderNumber}</Td>
                  <Td>{formatKES(Number(p.amount))}</Td>
                  <Td>
                    <Badge variant={PAYMENT_STATUS_META[p.status]?.variant ?? "default"}>
                      {PAYMENT_STATUS_META[p.status]?.label ?? p.status}
                    </Badge>
                  </Td>
                  <Td className="text-xs text-ink-400">{formatDateTime(p.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </section>
      </div>
    </div>
  );
}

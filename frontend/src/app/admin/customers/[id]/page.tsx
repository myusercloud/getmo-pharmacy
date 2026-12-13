import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { toggleCustomerActiveAction } from "@/actions/admin/users";
import { ORDER_STATUS_META } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await prisma.user.findFirst({
    where: { id, role: "CUSTOMER" },
    include: {
      orders: { orderBy: { createdAt: "desc" }, take: 20 },
      addresses: true,
      prescriptions: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });
  if (!customer) notFound();

  const paid = customer.orders.filter((o) => o.paymentStatus === "PAID");
  const ltv = paid.reduce((s, o) => s + Number(o.total), 0);

  return (
    <div>
      <div className="mb-2"><Link href="/admin/customers" className="text-xs font-medium text-ink-500 hover:text-ink-800">← Back to customers</Link></div>
      <PageHeader
        title={customer.name}
        description={`${customer.email}${customer.phone ? ` · ${customer.phone}` : ""}`}
        actions={
          <ActionButton
            action={toggleCustomerActiveAction}
            id={customer.id}
            variant={customer.isActive ? "danger" : "brand"}
            confirm={customer.isActive ? "Suspend this customer account?" : undefined}
          >
            {customer.isActive ? "Suspend account" : "Reactivate"}
          </ActionButton>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-ink-100 bg-white p-4"><p className="text-xs text-ink-500">Status</p><p className="mt-1">{customer.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="danger">Suspended</Badge>}</p></div>
        <div className="rounded-xl border border-ink-100 bg-white p-4"><p className="text-xs text-ink-500">Lifetime value</p><p className="mt-1 text-lg font-bold">{formatKES(ltv)}</p></div>
        <div className="rounded-xl border border-ink-100 bg-white p-4"><p className="text-xs text-ink-500">Joined</p><p className="mt-1 text-sm font-medium">{formatDate(customer.createdAt)}</p></div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <h2 className="mb-2 text-sm font-semibold text-ink-900">Orders</h2>
          <TableShell>
            <thead className="border-b border-ink-100 bg-cream-50">
              <tr><Th>Order</Th><Th>Total</Th><Th>Status</Th><Th>Date</Th></tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {customer.orders.map((o) => (
                <tr key={o.id}>
                  <Td><Link href={`/admin/orders/${o.id}`} className="font-medium text-brand-700 hover:underline">{o.orderNumber}</Link></Td>
                  <Td>{formatKES(Number(o.total))}</Td>
                  <Td><Badge variant={ORDER_STATUS_META[o.status]?.variant ?? "default"}>{ORDER_STATUS_META[o.status]?.label ?? o.status}</Badge></Td>
                  <Td className="text-xs text-ink-400">{formatDate(o.createdAt)}</Td>
                </tr>
              ))}
              {customer.orders.length === 0 && <tr><Td className="py-8 text-center text-ink-500">No orders yet.</Td></tr>}
            </tbody>
          </TableShell>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-ink-900">Addresses</h2>
            {customer.addresses.length === 0 ? <p className="mt-2 text-sm text-ink-500">No saved addresses.</p> : (
              <ul className="mt-2 space-y-2 text-sm text-ink-600">
                {customer.addresses.map((a) => (
                  <li key={a.id} className="border-b border-ink-100 pb-2 last:border-0">
                    <p className="font-medium text-ink-800">{a.label} {a.isDefault ? "(default)" : ""}</p>
                    <p className="text-xs">{a.address}, {a.town}, {a.county}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-ink-900">Prescriptions</h2>
            {customer.prescriptions.length === 0 ? <p className="mt-2 text-sm text-ink-500">None submitted.</p> : (
              <ul className="mt-2 space-y-1.5 text-xs text-ink-600">
                {customer.prescriptions.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{p.fileName}</span>
                    <Badge variant="default">{p.status.replaceAll("_", " ")}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

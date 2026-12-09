import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const customers = await prisma.user.findMany({
    where: {
      role: "CUSTOMER",
      deletedAt: null,
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { orders: true } },
      orders: { where: { paymentStatus: "PAID" }, select: { total: true } },
    },
    take: 100,
  });

  return (
    <div>
      <PageHeader title="Customers" description="View customer accounts and purchase history." />
      <form className="mb-4 flex items-end gap-2">
        <input name="q" defaultValue={q} placeholder="Name, email or phone" className="h-9 w-64 rounded-lg border border-ink-200 px-3 text-sm" />
        <button className="h-9 rounded-lg bg-ink-900 px-3 text-xs font-semibold text-white">Search</button>
        <Link href="/admin/customers" className="h-9 rounded-lg border border-ink-200 px-3 py-2 text-xs font-medium text-ink-600">Reset</Link>
      </form>

      <TableShell>
        <thead className="border-b border-ink-100 bg-cream-50">
          <tr><Th>Customer</Th><Th>Orders</Th><Th>Lifetime value</Th><Th>Joined</Th><Th>Status</Th><Th className="text-right">Action</Th></tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {customers.map((c) => {
            const ltv = c.orders.reduce((s, o) => s + Number(o.total), 0);
            return (
              <tr key={c.id}>
                <Td>
                  <span className="block font-medium text-ink-900">{c.name}</span>
                  <span className="text-[11px] text-ink-400">{c.email}</span>
                </Td>
                <Td>{c._count.orders}</Td>
                <Td>{formatKES(ltv)}</Td>
                <Td className="text-xs text-ink-400">{formatDate(c.createdAt)}</Td>
                <Td>{c.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="danger">Suspended</Badge>}</Td>
                <Td className="text-right">
                  <Link href={`/admin/customers/${c.id}`} className="rounded-md border border-ink-200 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50">View</Link>
                </Td>
              </tr>
            );
          })}
          {customers.length === 0 && <tr><Td className="py-10 text-center text-ink-500">No customers found.</Td></tr>}
        </tbody>
      </TableShell>
    </div>
  );
}

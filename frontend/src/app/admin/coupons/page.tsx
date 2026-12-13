import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { formatKES as money } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { CouponForm } from "@/components/admin/admin-forms";
import { toggleCouponAction } from "@/actions/admin/coupons";

export const dynamic = "force-dynamic";

export default async function CouponsPage() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { usages: true } } },
  });

  return (
    <div>
      <PageHeader title="Coupons & promotions" description="Create and manage promotional codes." />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TableShell>
            <thead className="border-b border-ink-100 bg-cream-50">
              <tr><Th>Code</Th><Th>Discount</Th><Th>Min spend</Th><Th>Uses</Th><Th>Expires</Th><Th>Status</Th><Th className="text-right">Action</Th></tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <Td className="font-mono font-semibold text-ink-900">{c.code}</Td>
                  <Td className="text-xs">{c.type === "PERCENT" ? `${Number(c.value)}%` : money(Number(c.value))}</Td>
                  <Td className="text-xs">{c.minSubtotal ? money(Number(c.minSubtotal)) : "—"}</Td>
                  <Td className="text-xs">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</Td>
                  <Td className="text-xs text-ink-400">{c.expiresAt ? formatDate(c.expiresAt) : "—"}</Td>
                  <Td>{c.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="default">Disabled</Badge>}</Td>
                  <Td className="text-right"><ActionButton action={toggleCouponAction} id={c.id}>{c.isActive ? "Disable" : "Enable"}</ActionButton></Td>
                </tr>
              ))}
              {coupons.length === 0 && <tr><Td className="py-10 text-center text-ink-500">No coupons yet.</Td></tr>}
            </tbody>
          </TableShell>
          <p className="mt-2 text-[11px] text-ink-400">Coupon usage is validated server-side at checkout with transaction-safe limits.</p>
        </div>
        <section className="rounded-xl border border-ink-100 bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-ink-900">New coupon</h2>
          <CouponForm />
        </section>
      </div>
    </div>
  );
}

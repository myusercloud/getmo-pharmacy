import { prisma } from "@/lib/db";
import { PageHeader, TableShell, Th, Td, StatCard } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { StockAdjustForm } from "@/components/admin/admin-forms";
import { Boxes, AlertTriangle, PackageX } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const products = await prisma.product.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true, sku: true, stockQuantity: true, lowStockThreshold: true },
    orderBy: { stockQuantity: "asc" },
  });
  const movements = await prisma.inventory.findMany({
    orderBy: { createdAt: "desc" },
    take: 12,
    include: { product: { select: { name: true } } },
  });

  const low = products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= p.lowStockThreshold);
  const out = products.filter((p) => p.stockQuantity === 0);
  const totalUnits = products.reduce((s, p) => s + p.stockQuantity, 0);

  return (
    <div>
      <PageHeader title="Inventory" description="Monitor stock and record movements. Adjustments are logged." />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total units" value={totalUnits} icon={<Boxes className="size-4" />} tone="brand" />
        <StatCard label="Low stock" value={low.length} hint="At or below threshold" icon={<AlertTriangle className="size-4" />} tone="warning" />
        <StatCard label="Out of stock" value={out.length} icon={<PackageX className="size-4" />} tone="danger" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <h2 className="mb-2 text-sm font-semibold text-ink-900">Stock levels</h2>
          <TableShell>
            <thead className="border-b border-ink-100 bg-cream-50">
              <tr><Th>Product</Th><Th>SKU</Th><Th>In stock</Th><Th>Threshold</Th><Th>State</Th></tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <Td className="max-w-56 truncate font-medium text-ink-900">{p.name}</Td>
                  <Td className="text-xs text-ink-400">{p.sku}</Td>
                  <Td className="font-semibold">{p.stockQuantity}</Td>
                  <Td className="text-xs">{p.lowStockThreshold}</Td>
                  <Td>
                    {p.stockQuantity === 0 ? <Badge variant="danger">Out</Badge>
                      : p.stockQuantity <= p.lowStockThreshold ? <Badge variant="warning">Low</Badge>
                        : <Badge variant="success">OK</Badge>}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-ink-900">Adjust stock</h2>
            <StockAdjustForm products={products.slice(0, 100)} />
          </section>
          <section className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-ink-900">Recent movements</h2>
            <ul className="space-y-2 text-xs">
              {movements.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-2 border-b border-ink-100 pb-2 last:border-0">
                  <span className="min-w-0 truncate text-ink-600">{m.product.name}</span>
                  <span className={m.type === "IN" ? "font-semibold text-emerald-600" : m.type === "OUT" ? "font-semibold text-red-600" : "font-semibold text-ink-700"}>
                    {m.type === "IN" ? "+" : m.type === "OUT" ? "−" : "="}{m.quantity}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

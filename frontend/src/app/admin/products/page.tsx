import Link from "next/link";
import Image from "next/image";
import { Plus, Search } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/action-button";
import { archiveProductAction } from "@/actions/admin/products";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q, status = "active" } = await searchParams;

  const products = await prisma.product.findMany({
    where: {
      ...(status === "archived"
        ? { deletedAt: { not: null } }
        : status === "all"
          ? {}
          : { deletedAt: null }),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { sku: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      images: { orderBy: { position: "asc" }, take: 1 },
      category: { select: { name: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 60,
  });

  const tabs = [
    { key: "active", label: "Active" },
    { key: "archived", label: "Archived" },
    { key: "all", label: "All" },
  ];

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage your catalogue, pricing and prescription requirements."
        actions={
          <Link href="/admin/products/new" className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-800">
            <Plus className="size-3.5" /> New product
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg border border-ink-100 bg-white p-1">
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={`/admin/products?status=${t.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={
                status === t.key
                  ? "rounded-md bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-800"
                  : "rounded-md px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-cream-100"
              }
            >
              {t.label}
            </Link>
          ))}
        </div>
        <form className="flex items-center gap-2">
          <input type="hidden" name="status" value={status} />
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-400" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search name or SKU"
              className="h-9 w-56 rounded-lg border border-ink-200 pl-8 pr-3 text-sm"
            />
          </div>
          <button className="h-9 rounded-lg bg-ink-900 px-3 text-xs font-semibold text-white">Search</button>
        </form>
      </div>

      <TableShell>
        <thead className="border-b border-ink-100 bg-cream-50">
          <tr>
            <Th>Product</Th>
            <Th>Category</Th>
            <Th>Price</Th>
            <Th>Stock</Th>
            <Th>Status</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {products.map((p) => (
            <tr key={p.id}>
              <Td>
                <div className="flex items-center gap-2.5">
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-md bg-cream-100">
                    {p.images[0] && (
                      <Image src={p.images[0].url} alt="" fill sizes="40px" className="object-cover" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="max-w-64 truncate font-medium text-ink-900">{p.name}</p>
                    <p className="text-[11px] text-ink-400">{p.sku}{p.requiresPrescription ? " · Rx" : ""}</p>
                  </div>
                </div>
              </Td>
              <Td className="text-xs">{p.category.name}</Td>
              <Td className="whitespace-nowrap">{formatKES(Number(p.price))}</Td>
              <Td>
                <span className={p.stockQuantity <= p.lowStockThreshold ? "font-semibold text-amber-600" : ""}>
                  {p.stockQuantity}
                </span>
              </Td>
              <Td>
                {p.deletedAt ? (
                  <Badge variant="default">Archived</Badge>
                ) : p.isActive ? (
                  <Badge variant="success">Active</Badge>
                ) : (
                  <Badge variant="warning">Hidden</Badge>
                )}
              </Td>
              <Td>
                <div className="flex items-center justify-end gap-2">
                  <Link href={`/admin/products/${p.id}/edit`} className="rounded-md border border-ink-200 px-2.5 py-1 text-xs font-medium text-ink-600 hover:bg-cream-100">
                    Edit
                  </Link>
                  <ActionButton
                    action={archiveProductAction}
                    id={p.id}
                    variant={p.deletedAt ? "default" : "danger"}
                    confirm={p.deletedAt ? undefined : `Archive ${p.name}? It will be hidden from the store.`}
                  >
                    {p.deletedAt ? "Restore" : "Archive"}
                  </ActionButton>
                </div>
              </Td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <Td className="py-10 text-center text-ink-500" >No products found.</Td>
            </tr>
          )}
        </tbody>
      </TableShell>
    </div>
  );
}

import { prisma } from "@/lib/db";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { ActionButton } from "@/components/admin/action-button";
import { CategoryForm, BrandForm } from "@/components/admin/admin-forms";
import {
  toggleCategoryActiveAction,
  toggleBrandActiveAction,
} from "@/actions/admin/catalog";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ position: "asc" }, { name: "asc" }],
      include: {
        parent: { select: { name: true } },
        _count: { select: { products: true } },
      },
    }),
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } },
    }),
  ]);

  return (
    <div>
      <PageHeader title="Categories & brands" description="Organise the catalogue and manage navigation." />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section>
            <h2 className="mb-2 text-sm font-semibold text-ink-900">Categories ({categories.length})</h2>
            <TableShell>
              <thead className="border-b border-ink-100 bg-cream-50">
                <tr><Th>Name</Th><Th>Parent</Th><Th>Products</Th><Th>Status</Th><Th className="text-right">Actions</Th></tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {categories.map((c) => (
                  <tr key={c.id}>
                    <Td className="font-medium text-ink-900">{c.name}<p className="text-[11px] text-ink-400">/{c.slug}</p></Td>
                    <Td className="text-xs">{c.parent?.name ?? "—"}</Td>
                    <Td>{c._count.products}</Td>
                    <Td>{c.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="default">Hidden</Badge>}</Td>
                    <Td className="text-right">
                      <ActionButton action={toggleCategoryActiveAction} id={c.id}>{c.isActive ? "Hide" : "Show"}</ActionButton>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          </section>

          <section>
            <h2 className="mb-2 text-sm font-semibold text-ink-900">Brands ({brands.length})</h2>
            <TableShell>
              <thead className="border-b border-ink-100 bg-cream-50">
                <tr><Th>Name</Th><Th>Products</Th><Th>Status</Th><Th className="text-right">Actions</Th></tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {brands.map((b) => (
                  <tr key={b.id}>
                    <Td className="font-medium text-ink-900">{b.name}<p className="text-[11px] text-ink-400">/{b.slug}</p></Td>
                    <Td>{b._count.products}</Td>
                    <Td>{b.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="default">Hidden</Badge>}</Td>
                    <Td className="text-right"><ActionButton action={toggleBrandActiveAction} id={b.id}>{b.isActive ? "Hide" : "Show"}</ActionButton></Td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-ink-900">Add category</h2>
            <CategoryForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
          </section>
          <section className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-ink-900">Add brand</h2>
            <BrandForm />
          </section>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { PRESCRIPTION_STATUS_META } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function AdminPrescriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const prescriptions = await prisma.prescription.findMany({
    where: status ? { status: status as never } : {},
    orderBy: { createdAt: "desc" },
    take: 80,
    include: {
      user: { select: { name: true } },
      product: { select: { name: true } },
      reviews: { orderBy: { createdAt: "desc" }, take: 1, include: { reviewer: { select: { name: true } } } },
    },
  });

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        description="Review submitted prescriptions privately. Only authorised staff can open documents."
      />

      <div className="mb-4 flex flex-wrap gap-1 rounded-lg border border-ink-100 bg-white p-1">
        <Link href="/admin/prescriptions" className={!status ? "rounded-md bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-800" : "rounded-md px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-cream-100"}>All</Link>
        {Object.keys(PRESCRIPTION_STATUS_META).map((s) => (
          <Link key={s} href={`/admin/prescriptions?status=${s}`} className={status === s ? "rounded-md bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-800" : "rounded-md px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-cream-100"}>
            {PRESCRIPTION_STATUS_META[s].label}
          </Link>
        ))}
      </div>

      <TableShell>
        <thead className="border-b border-ink-100 bg-cream-50">
          <tr><Th>Customer</Th><Th>Product</Th><Th>File</Th><Th>Status</Th><Th>Submitted</Th><Th className="text-right">Action</Th></tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {prescriptions.map((p) => (
            <tr key={p.id}>
              <Td>
                <span className="block font-medium text-ink-900">{p.customerName}</span>
                <span className="text-[11px] text-ink-400">{p.phone}</span>
              </Td>
              <Td className="text-xs">{p.product?.name ?? "General"}</Td>
              <Td className="max-w-40 truncate text-xs text-ink-500">{p.fileName}</Td>
              <Td><Badge variant={PRESCRIPTION_STATUS_META[p.status]?.variant ?? "default"}>{PRESCRIPTION_STATUS_META[p.status]?.label ?? p.status}</Badge></Td>
              <Td className="text-xs text-ink-400">{formatDate(p.createdAt)}</Td>
              <Td className="text-right">
                <Link href={`/admin/prescriptions/${p.id}`} className="rounded-md border border-ink-200 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50">Review</Link>
              </Td>
            </tr>
          ))}
          {prescriptions.length === 0 && <tr><Td className="py-10 text-center text-ink-500">No prescriptions found.</Td></tr>}
        </tbody>
      </TableShell>
    </div>
  );
}

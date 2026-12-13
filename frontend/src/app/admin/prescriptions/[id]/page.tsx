import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/admin/ui";
import { PrescriptionReviewForm } from "@/components/admin/admin-forms";
import { PRESCRIPTION_STATUS_META } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function AdminPrescriptionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const prescription = await prisma.prescription.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      product: { select: { name: true, slug: true } },
      order: { select: { id: true, orderNumber: true } },
      reviews: { orderBy: { createdAt: "desc" }, include: { reviewer: { select: { name: true } } } },
    },
  });
  if (!prescription) notFound();

  const isPdf = prescription.mimeType === "application/pdf";
  const fileUrl = `/api/files/prescriptions/${prescription.id}`;

  return (
    <div>
      <div className="mb-2"><Link href="/admin/prescriptions" className="text-xs font-medium text-ink-500 hover:text-ink-800">← Back to prescriptions</Link></div>
      <PageHeader
        title="Prescription review"
        description={`${prescription.customerName} · ${formatDateTime(prescription.createdAt)}`}
        actions={<Badge variant={PRESCRIPTION_STATUS_META[prescription.status]?.variant ?? "default"}>{PRESCRIPTION_STATUS_META[prescription.status]?.label ?? prescription.status}</Badge>}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="rounded-xl border border-ink-100 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-900"><Lock className="size-4 text-brand-600" /> Private document</h2>
              <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-brand-700 hover:underline">Open in new tab</a>
            </div>
            {isPdf ? (
              <iframe src={fileUrl} className="h-[560px] w-full rounded-lg border border-ink-100" title="Prescription PDF" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fileUrl} alt="Prescription document" className="max-h-[560px] w-full rounded-lg border border-ink-100 object-contain" />
            )}
          </div>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="text-sm font-semibold text-ink-900">Submission details</h2>
            <dl className="mt-2 space-y-1.5 text-sm text-ink-600">
              <div><dt className="text-xs text-ink-400">Name</dt><dd>{prescription.customerName}</dd></div>
              <div><dt className="text-xs text-ink-400">Phone</dt><dd>{prescription.phone}</dd></div>
              <div><dt className="text-xs text-ink-400">Email</dt><dd className="break-all">{prescription.email}</dd></div>
              <div><dt className="text-xs text-ink-400">File</dt><dd className="break-all">{prescription.fileName}</dd></div>
              {prescription.product && <div><dt className="text-xs text-ink-400">Product</dt><dd>{prescription.product.name}</dd></div>}
              {prescription.notes && <div><dt className="text-xs text-ink-400">Customer notes</dt><dd>{prescription.notes}</dd></div>}
              {prescription.order && <div><dt className="text-xs text-ink-400">Order</dt><dd><Link href={`/admin/orders/${prescription.order.id}`} className="font-semibold text-brand-700 hover:underline">{prescription.order.orderNumber}</Link></dd></div>}
              {prescription.user && <div><dt className="text-xs text-ink-400">Account</dt><dd><Link href={`/admin/customers/${prescription.user.id}`} className="font-semibold text-brand-700 hover:underline">{prescription.user.name}</Link></dd></div>}
            </dl>
          </section>

          <section className="rounded-xl border border-ink-100 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-ink-900">Pharmacist decision</h2>
            <PrescriptionReviewForm prescriptionId={prescription.id} currentStatus={prescription.status} />
          </section>

          {prescription.reviews.length > 0 && (
            <section className="rounded-xl border border-ink-100 bg-white p-4">
              <h2 className="text-sm font-semibold text-ink-900">Review history</h2>
              <ul className="mt-2 space-y-2 text-xs text-ink-600">
                {prescription.reviews.map((r) => (
                  <li key={r.id} className="border-b border-ink-100 pb-2 last:border-0">
                    <p className="font-medium text-ink-800">{r.decision.replaceAll("_", " ")}{r.reviewer ? ` · ${r.reviewer.name}` : ""}</p>
                    {r.notes && <p>{r.notes}</p>}
                    <p className="text-[11px] text-ink-400">{formatDateTime(r.createdAt)}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

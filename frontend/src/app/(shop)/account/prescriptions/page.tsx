import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Upload } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { buttonVariants } from "@/components/ui/button";
import { PRESCRIPTION_STATUS_META } from "@/lib/status";

export const metadata: Metadata = {
  title: "My prescriptions",
  robots: { index: false, follow: false },
};

export default async function PrescriptionsPage() {
  const user = await requireUser();
  const prescriptions = await prisma.prescription.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      reviews: { orderBy: { createdAt: "desc" }, take: 1 },
      product: { select: { name: true } },
    },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="display text-3xl font-semibold text-ink-900">Prescriptions</h1>
          <p className="mt-1.5 text-sm text-ink-500">
            Upload and track pharmacist reviews. Documents are private.
          </p>
        </div>
        <Link href="/prescriptions/upload" className={buttonVariants()}>
          <Upload className="size-4" /> Upload
        </Link>
      </div>

      <div className="mt-6">
        {prescriptions.length === 0 ? (
          <EmptyState
            icon={<FileText className="size-6" />}
            title="No prescriptions yet"
            description="Upload a photo or PDF of your prescription and a pharmacist will review it."
            action={<Link href="/prescriptions/upload" className={buttonVariants()}>Upload prescription</Link>}
          />
        ) : (
          <ul className="space-y-3">
            {prescriptions.map((p) => (
              <li key={p.id} className="rounded-xl border border-ink-100 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink-900">{p.fileName}</p>
                      <Badge variant={PRESCRIPTION_STATUS_META[p.status]?.variant ?? "default"}>
                        {PRESCRIPTION_STATUS_META[p.status]?.label ?? p.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-500">
                      Submitted {formatDate(p.createdAt)}
                      {p.product ? ` · For ${p.product.name}` : ""}
                    </p>
                    {p.reviews[0]?.notes && (
                      <p className="mt-2 rounded-lg bg-cream-100 p-2 text-xs text-ink-600">
                        Pharmacist: {p.reviews[0].notes}
                      </p>
                    )}
                    {p.status === "ADDITIONAL_INFO_REQUIRED" && (
                      <p className="mt-2 text-xs font-medium text-amber-700">
                        Please contact the pharmacy or upload a clearer document.
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/api/files/prescriptions/${p.id}`}
                    target="_blank"
                    className="text-xs font-semibold text-brand-700 hover:underline"
                  >
                    View document →
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

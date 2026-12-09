import type { Metadata } from "next";
import Link from "next/link";
import { Check, Lock, MessageCircle, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { PrescriptionForm } from "@/components/shop/prescription-form";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Upload a prescription",
  description:
    "Securely upload your prescription for review by a registered Getmo Homecare pharmacist. Private, encrypted and handled in line with Kenyan pharmacy regulations.",
  alternates: { canonical: "/prescriptions/upload" },
};

export default async function UploadPrescriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const { product: productSlug } = await searchParams;
  const [user, product] = await Promise.all([
    getCurrentUser(),
    productSlug
      ? prisma.product.findFirst({
          where: { slug: productSlug, isActive: true, deletedAt: null },
          select: { id: true, name: true, requiresPrescription: true },
        })
      : Promise.resolve(null),
  ]);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Prescriptions", href: "/prescriptions/upload" }, { label: "Upload" }]} />

      <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <p className="eyebrow">Prescription service</p>
          <h1 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
            Upload your prescription
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-500">
            Send us a clear photo or PDF. A registered pharmacist will review it,
            confirm your medicines and contact you if anything is unclear. Your
            document stays private.
          </p>

          <div className="mt-6 rounded-2xl border border-ink-100 bg-white p-5 sm:p-6">
            <PrescriptionForm
              user={user ? { name: user.name, email: user.email, phone: user.phone } : null}
              productId={product?.requiresPrescription ? product.id : undefined}
              productName={product?.requiresPrescription ? product.name : undefined}
            />
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
              <ShieldCheck className="size-4 text-brand-600" /> How it works
            </h2>
            <ol className="mt-3 space-y-3 text-sm text-ink-600">
              {[
                "Upload a clear photo or PDF of your prescription.",
                "A pharmacist verifies the document privately.",
                "We confirm your medicines and contact you if needed.",
                "Approved items can be ordered and delivered.",
              ].map((step, i) => (
                <li key={step} className="flex gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-xl border border-ink-100 bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
              <Lock className="size-4 text-brand-600" /> Privacy &amp; safety
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-500">
              {[
                "Documents are stored privately, never publicly.",
                "Only authorised pharmacy staff can open them.",
                "Handled under the Kenya Data Protection Act, 2019.",
                "Restricted medicines require professional verification.",
              ].map((t) => (
                <li key={t} className="flex gap-1.5">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" /> {t}
                </li>
              ))}
            </ul>
          </div>

          <a
            href={whatsappLink("Hello Getmo, I need help uploading a prescription.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl border border-ink-100 bg-white p-4 text-sm font-medium text-ink-700 hover:border-brand-200"
          >
            <MessageCircle className="size-4 text-emerald-600" /> Need help? Chat with a pharmacist
          </a>

          {!user && (
            <p className="text-xs text-ink-500">
              Tip:{" "}
              <Link href="/login?next=/prescriptions/upload" className="font-semibold text-brand-700 underline">
                sign in
              </Link>{" "}
              so your prescription appears in your account history.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}

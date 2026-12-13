"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, FileUp, Loader2, Lock } from "lucide-react";
import {
  uploadPrescriptionAction,
  type PrescriptionState,
} from "@/actions/prescription";

export function PrescriptionForm({
  user,
  productId,
  productName,
}: {
  user: { name: string; email: string; phone: string | null } | null;
  productId?: string;
  productName?: string;
}) {
  const [state, action, pending] = useActionState<PrescriptionState, FormData>(
    uploadPrescriptionAction,
    null,
  );

  if (state?.success) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
        <h2 className="mt-3 text-lg font-semibold text-emerald-900">Prescription received</h2>
        <p className="mt-1.5 text-sm text-emerald-800">{state.success}</p>
        {state.reference && (
          <p className="mt-3 inline-block rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-emerald-900">
            Reference: {state.reference}
          </p>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/account/prescriptions" className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800">
            Track prescription
          </Link>
          <Link href="/products" className="rounded-lg border border-ink-200 bg-white px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-cream-100">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      {state?.error && (
        <div role="alert" className="animate-shake flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" /> {state.error}
        </div>
      )}

      {productId && <input type="hidden" name="productId" value={productId} />}
      {productName && (
        <div className="rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm text-brand-800">
          Prescription for: <strong>{productName}</strong>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="customerName" className="mb-1.5 block text-xs font-medium text-ink-700">
            Full name
          </label>
          <input id="customerName" name="customerName" required defaultValue={user?.name} className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm" />
        </div>
        <div>
          <label htmlFor="pres-phone" className="mb-1.5 block text-xs font-medium text-ink-700">
            Phone number
          </label>
          <input id="pres-phone" name="phone" required inputMode="tel" defaultValue={user?.phone ?? ""} placeholder="0712 345 678" className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="pres-email" className="mb-1.5 block text-xs font-medium text-ink-700">
            Email address
          </label>
          <input id="pres-email" name="email" type="email" required defaultValue={user?.email} className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm" />
        </div>
      </div>

      <div>
        <label htmlFor="file" className="mb-1.5 block text-xs font-medium text-ink-700">
          Prescription document
        </label>
        <label
          htmlFor="file"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink-200 bg-cream-50 px-4 py-8 text-center hover:border-brand-300"
        >
          <FileUp className="size-7 text-brand-600" />
          <span className="text-sm font-medium text-ink-800">Click to upload</span>
          <span className="text-xs text-ink-500">JPG, PNG, WebP or PDF · max 8MB</span>
          <input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required className="sr-only" />
        </label>
      </div>

      <div>
        <label htmlFor="notes" className="mb-1.5 block text-xs font-medium text-ink-700">
          Notes for the pharmacist (optional)
        </label>
        <textarea id="notes" name="notes" rows={3} placeholder="Anything we should know?" className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" />
      </div>

      <label className="flex items-start gap-2 text-xs leading-relaxed text-ink-600">
        <input type="checkbox" name="consent" required className="mt-0.5 size-4 rounded accent-brand-700" />
        <span>
          I consent to Getmo Homecare&apos;s pharmacists reviewing this prescription
          for dispensing purposes, in line with the{" "}
          <Link href="/privacy" className="font-medium text-brand-700 underline">privacy policy</Link>.
          I understand my document is stored privately.
        </span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60 sm:w-auto sm:px-6"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
        {pending ? "Uploading securely…" : "Submit prescription"}
      </button>
      <p className="flex items-center gap-1.5 text-[11px] text-ink-400">
        <Lock className="size-3.5" /> Encrypted in transit · only authorised pharmacy staff can view
      </p>
    </form>
  );
}

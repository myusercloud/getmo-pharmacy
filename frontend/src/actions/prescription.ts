"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { prescriptionUploadSchema } from "@/lib/validations";
import { savePrivateFile, isAllowedUpload, MAX_UPLOAD_BYTES } from "@/lib/storage";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import { notifyUser } from "@/lib/notifications";

export type PrescriptionState =
  | { error?: string; success?: string; reference?: string }
  | null;

export async function uploadPrescriptionAction(
  _prev: PrescriptionState,
  formData: FormData,
): Promise<PrescriptionState> {
  const h = await headers();
  const limit = rateLimit(clientKey(h, "prescription"), 6, 300);
  if (!limit.allowed) {
    return { error: "Too many uploads. Please wait a few minutes and try again." };
  }

  const raw = Object.fromEntries(formData);
  const parsed = prescriptionUploadSchema.safeParse({
    ...raw,
    consent: raw.consent === "on" || raw.consent === "true",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your details." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Attach a prescription image or PDF." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "File is too large. Maximum size is 8MB." };
  }
  if (!isAllowedUpload(file.type, file.size)) {
    return { error: "Upload a JPG, PNG, WebP or PDF file." };
  }

  const user = await getCurrentUser();
  const buffer = Buffer.from(await file.arrayBuffer());

  let stored;
  try {
    stored = await savePrivateFile(buffer, file.type, "prescriptions");
  } catch (err) {
    console.error("Prescription upload failed", err);
    return { error: "We could not store your file. Please try again." };
  }

  const prescription = await prisma.prescription.create({
    data: {
      userId: user?.id ?? null,
      customerName: parsed.data.customerName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      notes: parsed.data.notes || null,
      productId: parsed.data.productId || null,
      fileKey: stored.key,
      fileName: file.name.slice(0, 200),
      mimeType: stored.mimeType,
      fileSize: stored.size,
      status: "SUBMITTED",
    },
  });

  if (user) {
    await notifyUser({
      userId: user.id,
      type: "prescription.received",
      title: "Prescription received",
      body: "Our pharmacy team has received your prescription and will review it shortly.",
    });
  }

  revalidatePath("/account/prescriptions");
  revalidatePath("/admin/prescriptions");

  return {
    success:
      "Prescription submitted securely. A pharmacist will review it and contact you if anything is needed.",
    reference: prescription.id.slice(0, 8).toUpperCase(),
  };
}

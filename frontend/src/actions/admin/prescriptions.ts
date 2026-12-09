"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { prescriptionReviewSchema } from "@/lib/validations";
import { recordAudit } from "@/lib/audit";
import { notifyUser, sendEmail } from "@/lib/notifications";

export type AdminState = { error?: string; success?: string } | null;

export async function reviewPrescriptionAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("prescriptions:review");
  const parsed = prescriptionReviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid review." };
  }
  const { prescriptionId, decision, notes } = parsed.data;

  const prescription = await prisma.prescription.findUnique({
    where: { id: prescriptionId },
    include: { user: { select: { id: true, email: true, name: true } } },
  });
  if (!prescription) return { error: "Prescription not found." };

  await prisma.$transaction([
    prisma.prescription.update({
      where: { id: prescriptionId },
      data: { status: decision },
    }),
    prisma.prescriptionReview.create({
      data: {
        prescriptionId,
        reviewerId: user.id,
        decision,
        notes: notes || null,
      },
    }),
  ]);

  if (prescription.userId) {
    const messages: Record<string, string> = {
      UNDER_REVIEW: "Your prescription is being reviewed by our pharmacist.",
      ADDITIONAL_INFO_REQUIRED:
        "Our pharmacist needs more information about your prescription. Please contact us or upload a clearer document.",
      APPROVED:
        "Your prescription has been approved by our pharmacist. You can now order the prescribed items.",
      REJECTED:
        "Unfortunately your prescription could not be approved. Please contact our pharmacy team for guidance.",
      EXPIRED: "Your prescription has expired and can no longer be used for dispensing.",
    };
    await notifyUser({
      userId: prescription.userId,
      type: "prescription.status",
      title: "Prescription update",
      body: messages[decision] ?? "Your prescription status was updated.",
    });
  }

  await sendEmail({
    to: prescription.email,
    subject: "Your Getmo Homecare prescription update",
    text:
      decision === "APPROVED"
        ? "Good news — your prescription has been approved. You can now order your prescribed medicines."
        : `Your prescription status is now ${decision.replaceAll("_", " ").toLowerCase()}. ${
            notes ? `Pharmacist note: ${notes}` : "Our team will contact you if needed."
          }`,
  });

  await recordAudit({
    actorId: user.id,
    action: "prescription.review",
    entity: "Prescription",
    entityId: prescriptionId,
    metadata: { decision },
  });
  revalidatePath("/admin/prescriptions");
  revalidatePath(`/admin/prescriptions/${prescriptionId}`);
  revalidatePath("/account/prescriptions");
  return { success: `Prescription marked ${decision.replaceAll("_", " ").toLowerCase()}.` };
}

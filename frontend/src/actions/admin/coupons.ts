"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { couponSchema } from "@/lib/validations";
import { recordAudit } from "@/lib/audit";
import { toDecimal } from "@/lib/money";

export type AdminState = { error?: string; success?: string } | null;

export async function createCouponAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("coupons:write");
  const raw = Object.fromEntries(formData);
  const parsed = couponSchema.safeParse({
    ...raw,
    isActive: raw.isActive === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the coupon details." };
  }
  const d = parsed.data;
  const existing = await prisma.coupon.findUnique({ where: { code: d.code } });
  if (existing) return { error: "A coupon with this code already exists." };

  await prisma.coupon.create({
    data: {
      code: d.code,
      type: d.type,
      value: toDecimal(d.value),
      minSubtotal: d.minSubtotal ? toDecimal(d.minSubtotal) : null,
      maxUses: d.maxUses ?? null,
      startsAt: d.startsAt ? new Date(d.startsAt) : null,
      expiresAt: d.expiresAt ? new Date(d.expiresAt) : null,
      isActive: d.isActive ?? true,
    },
  });
  await recordAudit({
    actorId: user.id,
    action: "coupon.create",
    entity: "Coupon",
    metadata: { code: d.code },
  });
  revalidatePath("/admin/coupons");
  return { success: "Coupon created." };
}

export async function toggleCouponAction(couponId: string) {
  const user = await requirePermission("coupons:write");
  const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });
  if (!coupon) return { ok: false, message: "Coupon not found." };
  await prisma.coupon.update({
    where: { id: couponId },
    data: { isActive: !coupon.isActive },
  });
  await recordAudit({
    actorId: user.id,
    action: "coupon.toggle",
    entity: "Coupon",
    entityId: couponId,
  });
  revalidatePath("/admin/coupons");
  return { ok: true, message: "Coupon updated." };
}

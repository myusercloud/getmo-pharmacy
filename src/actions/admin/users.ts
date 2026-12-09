"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission, hashPassword } from "@/lib/auth";
import { staffUserSchema } from "@/lib/validations";
import { recordAudit } from "@/lib/audit";

export type AdminState = { error?: string; success?: string } | null;

export async function inviteStaffAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const actor = await requirePermission("users:manage");
  const parsed = staffUserSchema.safeParse({
    ...Object.fromEntries(formData),
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the staff details." };
  }
  const d = parsed.data;
  if (!d.password) return { error: "Set an initial password (min 8 characters)." };

  const existing = await prisma.user.findUnique({ where: { email: d.email } });
  if (existing) return { error: "A user with this email already exists." };

  const created = await prisma.user.create({
    data: {
      name: d.name,
      email: d.email,
      phone: d.phone || null,
      passwordHash: await hashPassword(d.password),
      role: d.role,
      isActive: d.isActive ?? true,
      emailVerified: true,
    },
  });
  await recordAudit({
    actorId: actor.id,
    action: "staff.create",
    entity: "User",
    entityId: created.id,
    metadata: { role: d.role },
  });
  revalidatePath("/admin/users");
  return { success: "Staff account created." };
}

const ASSIGNABLE_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "PHARMACIST",
  "ORDER_MANAGER",
  "INVENTORY_MANAGER",
] as const;

export async function updateStaffAction(
  userId: string,
  data: { role?: string; isActive?: boolean },
) {
  const actor = await requirePermission("users:manage");
  if (data.role && !ASSIGNABLE_ROLES.includes(data.role as never)) {
    return { ok: false, message: "Invalid role." };
  }
  if (
    typeof data.isActive !== "undefined" &&
    typeof data.isActive !== "boolean"
  ) {
    return { ok: false, message: "Invalid account status." };
  }
  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) return { ok: false, message: "User not found." };
  if (target.role === "CUSTOMER") {
    return { ok: false, message: "Use customer tools to manage customers." };
  }
  if (target.id === actor.id) {
    return { ok: false, message: "You cannot change your own role or access here." };
  }
  if (
    target.role === "SUPER_ADMIN" &&
    actor.role !== "SUPER_ADMIN"
  ) {
    return { ok: false, message: "Only a Super Admin can modify a Super Admin." };
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.role ? { role: data.role as never } : {}),
      ...(typeof data.isActive === "boolean" ? { isActive: data.isActive } : {}),
    },
  });
  await recordAudit({
    actorId: actor.id,
    action: "staff.update",
    entity: "User",
    entityId: userId,
    metadata: data,
  });
  revalidatePath("/admin/users");
  return { ok: true, message: "Staff account updated." };
}

export async function toggleCustomerActiveAction(userId: string) {
  const actor = await requirePermission("users:manage");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { ok: false, message: "Customer not found." };
  if (user.role !== "CUSTOMER") {
    return { ok: false, message: "This is a staff account; manage it in Staff & roles." };
  }
  await prisma.user.update({
    where: { id: userId },
    data: { isActive: !user.isActive },
  });
  await recordAudit({
    actorId: actor.id,
    action: "customer.status",
    entity: "User",
    entityId: userId,
    metadata: { isActive: !user.isActive },
  });
  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${userId}`);
  return {
    ok: true,
    message: user.isActive ? "Customer account suspended." : "Customer account reactivated.",
  };
}

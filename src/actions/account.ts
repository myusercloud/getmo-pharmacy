"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  getCurrentUser,
  hashPassword,
  requireUser,
  verifyPassword,
} from "@/lib/auth";
import {
  addressSchema,
  passwordChangeSchema,
  profileSchema,
} from "@/lib/validations";

export type AccountState = { error?: string; success?: string } | null;

export async function updateProfileAction(
  _prev: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in required." };
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name, phone: parsed.data.phone || null },
  });
  revalidatePath("/account");
  return { success: "Profile updated." };
}

export async function changePasswordAction(
  _prev: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in required." };
  const parsed = passwordChangeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }
  const valid = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
  if (!valid) return { error: "Your current password is incorrect." };
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });
  return { success: "Password changed successfully." };
}

export async function addAddressAction(
  _prev: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const user = await requireUser().catch(() => null);
  if (!user) return { error: "Sign in required." };
  const raw = Object.fromEntries(formData);
  const parsed = addressSchema.safeParse({
    ...raw,
    isDefault: raw.isDefault === "on" || raw.isDefault === "true",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  }
  const d = parsed.data;
  if (d.isDefault) {
    await prisma.address.updateMany({
      where: { userId: user.id },
      data: { isDefault: false },
    });
  }
  await prisma.address.create({
    data: {
      userId: user.id,
      label: d.label,
      recipient: d.recipient,
      phone: d.phone,
      county: d.county,
      town: d.town,
      address: d.address,
      instructions: d.instructions || null,
      isDefault: !!d.isDefault,
    },
  });
  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
  return { success: "Address saved." };
}

export async function deleteAddressAction(addressId: string) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in required." };
  await prisma.address.deleteMany({ where: { id: addressId, userId: user.id } });
  revalidatePath("/account/addresses");
  return { ok: true, message: "Address removed." };
}

export async function setDefaultAddressAction(addressId: string) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in required." };
  await prisma.address.updateMany({
    where: { userId: user.id },
    data: { isDefault: false },
  });
  await prisma.address.updateMany({
    where: { id: addressId, userId: user.id },
    data: { isDefault: true },
  });
  revalidatePath("/account/addresses");
  return { ok: true, message: "Default address updated." };
}

export async function markNotificationsReadAction() {
  const user = await getCurrentUser();
  if (!user) return { ok: false };
  await prisma.notification.updateMany({
    where: { userId: user.id, isRead: false },
    data: { isRead: true },
  });
  revalidatePath("/account/notifications");
  return { ok: true };
}

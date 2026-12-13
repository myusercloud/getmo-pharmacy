"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { brandSchema, categorySchema } from "@/lib/validations";
import { recordAudit } from "@/lib/audit";

export type AdminState = { error?: string; success?: string } | null;

export async function createCategoryAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("categories:write");
  const raw = Object.fromEntries(formData);
  const parsed = categorySchema.safeParse({
    ...raw,
    isActive: raw.isActive === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the category details." };
  }
  const d = parsed.data;
  const existing = await prisma.category.findUnique({ where: { slug: d.slug } });
  if (existing) return { error: "A category with this slug already exists." };

  await prisma.category.create({
    data: {
      name: d.name,
      slug: d.slug,
      description: d.description || null,
      image: d.image || null,
      parentId: d.parentId || null,
      position: d.position,
      isActive: d.isActive ?? true,
    },
  });
  await recordAudit({
    actorId: user.id,
    action: "category.create",
    entity: "Category",
    metadata: { slug: d.slug },
  });
  revalidateTag("nav-categories");
  revalidateTag("home");
  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { success: "Category created." };
}

export async function createBrandAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("categories:write");
  const raw = Object.fromEntries(formData);
  const parsed = brandSchema.safeParse({
    ...raw,
    isActive: raw.isActive === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the brand details." };
  }
  const d = parsed.data;
  const existing = await prisma.brand.findUnique({ where: { slug: d.slug } });
  if (existing) return { error: "A brand with this slug already exists." };
  await prisma.brand.create({
    data: {
      name: d.name,
      slug: d.slug,
      description: d.description || null,
      logo: d.logo || null,
      isActive: d.isActive ?? true,
    },
  });
  await recordAudit({
    actorId: user.id,
    action: "brand.create",
    entity: "Brand",
    metadata: { slug: d.slug },
  });
  revalidatePath("/admin/categories");
  return { success: "Brand created." };
}

export async function toggleCategoryActiveAction(id: string) {
  const user = await requirePermission("categories:write");
  const cat = await prisma.category.findUnique({ where: { id } });
  if (!cat) return { ok: false, message: "Category not found." };
  await prisma.category.update({
    where: { id },
    data: { isActive: !cat.isActive },
  });
  await recordAudit({
    actorId: user.id,
    action: "category.toggle",
    entity: "Category",
    entityId: id,
  });
  revalidateTag("nav-categories");
  revalidateTag("home");
  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { ok: true, message: "Category updated." };
}

export async function toggleBrandActiveAction(id: string) {
  const user = await requirePermission("categories:write");
  const brand = await prisma.brand.findUnique({ where: { id } });
  if (!brand) return { ok: false, message: "Brand not found." };
  await prisma.brand.update({
    where: { id },
    data: { isActive: !brand.isActive },
  });
  await recordAudit({
    actorId: user.id,
    action: "brand.toggle",
    entity: "Brand",
    entityId: id,
  });
  revalidatePath("/admin/categories");
  return { ok: true, message: "Brand updated." };
}

export async function adjustStockAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("inventory:write");
  const productId = String(formData.get("productId") || "");
  const type = String(formData.get("type") || "IN") as "IN" | "OUT" | "ADJUSTMENT";
  const quantity = Number(formData.get("quantity"));
  const reason = String(formData.get("reason") || "").slice(0, 200);

  if (!/^[0-9a-f-]{36}$/i.test(productId)) return { error: "Invalid product." };
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return { error: "Enter a positive whole number." };
  }
  if (!["IN", "OUT", "ADJUSTMENT"].includes(type)) {
    return { error: "Invalid stock movement type." };
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return { error: "Product not found." };

  let delta = 0;
  if (type === "IN") delta = quantity;
  else if (type === "OUT") delta = -quantity;
  else delta = quantity - product.stockQuantity;

  const newStock = product.stockQuantity + delta;
  if (newStock < 0) return { error: "Stock cannot go below zero." };

  await prisma.$transaction([
    prisma.product.update({
      where: { id: productId },
      data: { stockQuantity: newStock },
    }),
    prisma.inventory.create({
      data: {
        productId,
        type,
        quantity: Math.abs(delta),
        balanceAfter: newStock,
        reason: reason || "Manual adjustment",
        createdById: user.id,
      },
    }),
  ]);
  await recordAudit({
    actorId: user.id,
    action: "inventory.adjust",
    entity: "Product",
    entityId: productId,
    metadata: { type, delta, newStock, reason },
  });
  revalidateTag("home");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/products");
  return { success: `Stock updated to ${newStock}.` };
}

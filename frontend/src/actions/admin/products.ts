"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { productSchema } from "@/lib/validations";
import { recordAudit } from "@/lib/audit";
import { toDecimal } from "@/lib/money";

export type AdminState = { error?: string; success?: string } | null;

function parseImageUrls(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter((s) => /^https?:\/\/.+/.test(s))
    .slice(0, 8);
}

function parseProductForm(formData: FormData) {
  const raw = Object.fromEntries(formData);
  return productSchema.safeParse({
    ...raw,
    requiresPrescription: raw.requiresPrescription === "on",
    isActive: raw.isActive === "on",
    isFeatured: raw.isFeatured === "on",
    isBestSeller: raw.isBestSeller === "on",
  });
}

export async function createProductAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("products:write");
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the product details." };
  }
  const data = parsed.data;

  const existing = await prisma.product.findFirst({
    where: { OR: [{ slug: data.slug }, { sku: data.sku }] },
  });
  if (existing) {
    return { error: "A product with this slug or SKU already exists." };
  }

  const imageUrls = parseImageUrls(data.imageUrls);

  try {
    await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          name: data.name,
          slug: data.slug,
          sku: data.sku,
          shortDescription: data.shortDescription || null,
          description: data.description,
          ingredients: data.ingredients || null,
          usage: data.usage || null,
          price: toDecimal(data.price),
          compareAtPrice: data.compareAtPrice
            ? toDecimal(data.compareAtPrice)
            : null,
          stockQuantity: data.stockQuantity,
          lowStockThreshold: data.lowStockThreshold,
          categoryId: data.categoryId,
          brandId: data.brandId || null,
          requiresPrescription: !!data.requiresPrescription,
          isActive: data.isActive ?? true,
          isFeatured: !!data.isFeatured,
          isBestSeller: !!data.isBestSeller,
          seoTitle: data.seoTitle || null,
          seoDescription: data.seoDescription || null,
          images: {
            create: imageUrls.map((url, i) => ({
              url,
              alt: `${data.name} image ${i + 1}`,
              position: i,
            })),
          },
        },
      });
      await tx.inventory.create({
        data: {
          productId: product.id,
          type: "IN",
          quantity: data.stockQuantity,
          balanceAfter: data.stockQuantity,
          reason: "Initial stock",
          createdById: user.id,
        },
      });
    });
  } catch (err) {
    console.error("createProduct", err);
    return { error: "Could not create the product." };
  }

  await recordAudit({
    actorId: user.id,
    action: "product.create",
    entity: "Product",
    metadata: { slug: data.slug },
  });
  revalidateTag("home");
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  redirect("/admin/products?created=1");
}

export async function updateProductAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("products:write");
  const id = String(formData.get("id") || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: "Invalid product." };
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the product details." };
  }
  const data = parsed.data;

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return { error: "Product not found." };

  const conflict = await prisma.product.findFirst({
    where: {
      id: { not: id },
      OR: [{ slug: data.slug }, { sku: data.sku }],
    },
  });
  if (conflict) return { error: "Another product already uses this slug or SKU." };

  const imageUrls = parseImageUrls(data.imageUrls);

  try {
    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          name: data.name,
          slug: data.slug,
          sku: data.sku,
          shortDescription: data.shortDescription || null,
          description: data.description,
          ingredients: data.ingredients || null,
          usage: data.usage || null,
          price: toDecimal(data.price),
          compareAtPrice: data.compareAtPrice
            ? toDecimal(data.compareAtPrice)
            : null,
          lowStockThreshold: data.lowStockThreshold,
          categoryId: data.categoryId,
          brandId: data.brandId || null,
          requiresPrescription: !!data.requiresPrescription,
          isActive: data.isActive ?? true,
          isFeatured: !!data.isFeatured,
          isBestSeller: !!data.isBestSeller,
          seoTitle: data.seoTitle || null,
          seoDescription: data.seoDescription || null,
        },
      });
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (imageUrls.length > 0) {
        await tx.productImage.createMany({
          data: imageUrls.map((url, i) => ({
            productId: id,
            url,
            alt: `${data.name} image ${i + 1}`,
            position: i,
          })),
        });
      }
    });
  } catch (err) {
    console.error("updateProduct", err);
    return { error: "Could not update the product." };
  }

  await recordAudit({
    actorId: user.id,
    action: "product.update",
    entity: "Product",
    entityId: id,
    metadata: { slug: data.slug },
  });
  revalidateTag("home");
  revalidatePath("/admin/products");
  revalidatePath(`/products/${data.slug}`);
  revalidatePath("/products");
  revalidatePath("/");
  return { success: "Product updated." };
}

export async function archiveProductAction(productId: string) {
  const user = await requirePermission("products:write");
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, deletedAt: true, slug: true },
  });
  if (!product) return { ok: false, message: "Product not found." };

  const archiving = !product.deletedAt;
  await prisma.product.update({
    where: { id: productId },
    data: archiving
      ? { deletedAt: new Date(), isActive: false, isFeatured: false, isBestSeller: false }
      : { deletedAt: null },
  });
  await recordAudit({
    actorId: user.id,
    action: archiving ? "product.archive" : "product.restore",
    entity: "Product",
    entityId: productId,
    metadata: { slug: product.slug },
  });
  revalidateTag("home");
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath(`/products/${product.slug}`);
  revalidatePath("/");
  return {
    ok: true,
    message: archiving ? "Product archived." : "Product restored.",
  };
}

"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export type WishlistResult = {
  ok: boolean;
  message: string;
  requiresAuth?: boolean;
  active?: boolean;
};

export async function toggleWishlistAction(
  productId: string,
): Promise<WishlistResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      requiresAuth: true,
      message: "Sign in to save items to your wishlist.",
    };
  }
  if (!/^[0-9a-f-]{36}$/i.test(productId)) {
    return { ok: false, message: "Invalid product." };
  }
  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true, deletedAt: null },
    select: { id: true },
  });
  if (!product) return { ok: false, message: "Product unavailable." };

  const wishlist = await prisma.wishlist.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id },
  });
  const existing = await prisma.wishlistItem.findUnique({
    where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
  });
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    revalidatePath("/account/wishlist");
    return { ok: true, message: "Removed from wishlist.", active: false };
  }
  await prisma.wishlistItem.create({
    data: { wishlistId: wishlist.id, productId },
  });
  revalidatePath("/account/wishlist");
  return { ok: true, message: "Saved to wishlist.", active: true };
}

export async function removeWishlistItemAction(productId: string) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in required." };
  const wishlist = await prisma.wishlist.findUnique({ where: { userId: user.id } });
  if (!wishlist) return { ok: true, message: "Item removed." };
  await prisma.wishlistItem.deleteMany({
    where: { wishlistId: wishlist.id, productId },
  });
  revalidatePath("/account/wishlist");
  return { ok: true, message: "Item removed." };
}

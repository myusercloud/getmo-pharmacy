"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  addToCartLine,
  getCartCount,
  removeCartLine,
  resolveCart,
  updateCartLine,
  writeCartLines,
} from "@/lib/cart";
import { clampQty } from "@/lib/money";

export type CartActionResult = {
  ok: boolean;
  message: string;
  count?: number;
};

async function validateProduct(productId: string, quantity: number) {
  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true, deletedAt: null },
    select: { id: true, stockQuantity: true, name: true },
  });
  if (!product) return { error: "This product is no longer available." as const };
  if (product.stockQuantity <= 0) return { error: "This product is out of stock." as const };
  const qty = Math.min(clampQty(quantity), product.stockQuantity);
  return { product, qty };
}

export async function addToCartAction(
  productId: string,
  quantity = 1,
): Promise<CartActionResult> {
  if (!/^[0-9a-f-]{36}$/i.test(productId)) {
    return { ok: false, message: "Invalid product." };
  }
  const check = await validateProduct(productId, quantity);
  if ("error" in check) return { ok: false, message: check.error ?? "This product is unavailable." };

  const lines = await addToCartLine(check.product.id, check.qty);
  // Never let a line exceed live stock (including previously added quantity).
  const line = lines.find((l) => l.productId === check.product.id);
  if (line && line.quantity > check.product.stockQuantity) {
    line.quantity = check.product.stockQuantity;
    await writeCartLines(lines);
  }
  const cart = await resolveCart(lines);
  revalidatePath("/", "layout");
  return { ok: true, message: `${check.product.name} added to cart.`, count: cart.count };
}

export async function updateCartItemAction(
  productId: string,
  quantity: number,
): Promise<CartActionResult> {
  const lines = await resolveCart();
  const item = lines.items.find((i) => i.productId === productId);
  if (item && quantity > item.stock) {
    return { ok: false, message: `Only ${item.stock} left in stock.`, count: lines.count };
  }
  await updateCartLine(productId, quantity);
  const cart = await resolveCart();
  revalidatePath("/cart");
  revalidatePath("/", "layout");
  return { ok: true, message: "Cart updated.", count: cart.count };
}

export async function removeCartItemAction(
  productId: string,
): Promise<CartActionResult> {
  await removeCartLine(productId);
  const cart = await resolveCart();
  revalidatePath("/cart");
  revalidatePath("/", "layout");
  return { ok: true, message: "Item removed.", count: cart.count };
}

export async function getCartCountAction() {
  return getCartCount();
}

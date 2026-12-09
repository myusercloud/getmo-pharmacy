import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { clampQty, roundMoney } from "@/lib/money";
import { deliveryFee, freeDeliveryThreshold } from "@/lib/site";

export const CART_COOKIE = "getmo_cart";
const CART_MAX_AGE = 60 * 60 * 24 * 30;

export type CartLine = { productId: string; quantity: number };

export type ResolvedCartItem = {
  productId: string;
  slug: string;
  name: string;
  sku: string;
  image: string | null;
  price: number;
  compareAtPrice: number | null;
  quantity: number;
  lineTotal: number;
  stock: number;
  requiresPrescription: boolean;
  category: string;
  brand: string | null;
};

export type ResolvedCart = {
  items: ResolvedCartItem[];
  count: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  hasPrescriptionItems: boolean;
  freeDeliveryRemaining: number;
};

const EMPTY_CART: ResolvedCart = {
  items: [],
  count: 0,
  subtotal: 0,
  deliveryFee: 0,
  total: 0,
  hasPrescriptionItems: false,
  freeDeliveryRemaining: freeDeliveryThreshold,
};

function parseCartValue(raw: string | undefined): CartLine[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(decodeURIComponent(raw));
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const lines: CartLine[] = [];
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry.productId === "string" &&
        typeof entry.quantity === "number" &&
        /^[0-9a-f-]{36}$/i.test(entry.productId) &&
        !seen.has(entry.productId)
      ) {
        seen.add(entry.productId);
        lines.push({
          productId: entry.productId,
          quantity: clampQty(entry.quantity),
        });
      }
      if (lines.length >= 50) break;
    }
    return lines;
  } catch {
    return [];
  }
}

export async function getCartLines(): Promise<CartLine[]> {
  const store = await cookies();
  return parseCartValue(store.get(CART_COOKIE)?.value);
}

export async function writeCartLines(lines: CartLine[]) {
  const store = await cookies();
  if (lines.length === 0) {
    store.set(CART_COOKIE, "", {
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });
    return;
  }
  store.set(CART_COOKIE, encodeURIComponent(JSON.stringify(lines)), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: CART_MAX_AGE,
  });
}

export async function resolveCart(lines?: CartLine[]): Promise<ResolvedCart> {
  const cartLines = lines ?? (await getCartLines());
  if (cartLines.length === 0) return EMPTY_CART;

  const products = await prisma.product.findMany({
    where: {
      id: { in: cartLines.map((l) => l.productId) },
      isActive: true,
      deletedAt: null,
    },
    include: {
      images: { orderBy: { position: "asc" }, take: 1 },
      category: { select: { name: true } },
      brand: { select: { name: true } },
    },
  });

  const byId = new Map(products.map((p) => [p.id, p]));
  const items: ResolvedCartItem[] = [];

  for (const line of cartLines) {
    const p = byId.get(line.productId);
    if (!p) continue;
    const quantity = clampQty(line.quantity);
    const price = Number(p.price);
    items.push({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      sku: p.sku,
      image: p.images[0]?.url ?? null,
      price,
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
      quantity,
      lineTotal: roundMoney(price * quantity),
      stock: p.stockQuantity,
      requiresPrescription: p.requiresPrescription,
      category: p.category.name,
      brand: p.brand?.name ?? null,
    });
  }

  const subtotal = roundMoney(items.reduce((s, i) => s + i.lineTotal, 0));
  const count = items.reduce((s, i) => s + i.quantity, 0);
  const fee =
    subtotal === 0 || subtotal >= freeDeliveryThreshold ? 0 : deliveryFee;
  const freeDeliveryRemaining = Math.max(
    0,
    roundMoney(freeDeliveryThreshold - subtotal),
  );

  return {
    items,
    count,
    subtotal,
    deliveryFee: fee,
    total: roundMoney(subtotal + fee),
    hasPrescriptionItems: items.some((i) => i.requiresPrescription),
    freeDeliveryRemaining,
  };
}

export async function addToCartLine(productId: string, quantity = 1) {
  const lines = await getCartLines();
  const existing = lines.find((l) => l.productId === productId);
  if (existing) {
    existing.quantity = clampQty(existing.quantity + quantity);
  } else {
    if (lines.length >= 50) throw new Error("Cart is full.");
    lines.push({ productId, quantity: clampQty(quantity) });
  }
  await writeCartLines(lines);
  return lines;
}

export async function updateCartLine(productId: string, quantity: number) {
  const lines = await getCartLines();
  if (quantity <= 0) {
    await writeCartLines(lines.filter((l) => l.productId !== productId));
    return;
  }
  const line = lines.find((l) => l.productId === productId);
  if (line) line.quantity = clampQty(quantity);
  await writeCartLines(lines);
}

export async function removeCartLine(productId: string) {
  const lines = await getCartLines();
  await writeCartLines(lines.filter((l) => l.productId !== productId));
}

export async function clearCart() {
  await writeCartLines([]);
}

export async function getCartCount() {
  const lines = await getCartLines();
  return lines.reduce((s, l) => s + l.quantity, 0);
}

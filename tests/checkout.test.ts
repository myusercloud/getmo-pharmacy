import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/db";
import { resolveCart } from "@/lib/cart";
import { createOrder, CheckoutError } from "@/lib/checkout";
import type { CheckoutInput } from "@/lib/validations";

const suffix = `${Date.now()}`;
let userId: string;
let categoryId: string;
const productIds: string[] = [];

const baseInput: CheckoutInput = {
  customerName: "Checkout Test",
  email: `checkout-${suffix}@example.test`,
  phone: "0712345678",
  county: "Nairobi",
  town: "Westlands",
  address: "123 Test Street",
  paymentMethod: "CASH_ON_DELIVERY",
  consent: true,
} as CheckoutInput;

async function makeProduct(opts: {
  price?: number;
  stock?: number;
  rx?: boolean;
  slug: string;
}) {
  const p = await prisma.product.create({
    data: {
      name: `Test Product ${opts.slug}`,
      slug: opts.slug,
      sku: `SKU-${opts.slug}`,
      description: "Test product description for checkout tests.",
      price: opts.price ?? 100,
      stockQuantity: opts.stock ?? 5,
      requiresPrescription: opts.rx ?? false,
      categoryId,
    },
  });
  productIds.push(p.id);
  return p;
}

beforeAll(async () => {
  const user = await prisma.user.create({
    data: {
      name: "Checkout Test",
      email: baseInput.email,
      passwordHash: "not-used",
    },
  });
  userId = user.id;
  const category = await prisma.category.findFirst({ where: { isActive: true } });
  if (!category) throw new Error("Seed the database before running this test.");
  categoryId = category.id;
});

afterAll(async () => {
  await prisma.order.deleteMany({ where: { userId } });
  await prisma.product.deleteMany({ where: { id: { in: productIds } } });
  await prisma.user.deleteMany({ where: { id: userId } });
  await prisma.coupon.deleteMany({ where: { code: { startsWith: `TST${suffix}` } } });
  await prisma.$disconnect();
});

describe("checkout / order creation", () => {
  it("creates an order, decrements stock and records an inventory movement", async () => {
    const product = await makeProduct({ price: 100, stock: 5, slug: `co-ok-${suffix}` });
    const cart = await resolveCart([{ productId: product.id, quantity: 2 }]);
    expect(cart.subtotal).toBe(200);

    const result = await createOrder(baseInput, userId, baseInput.email, cart);

    const order = await prisma.order.findUnique({
      where: { orderNumber: result.orderNumber },
      include: { items: true, payments: true },
    });
    expect(order).toBeTruthy();
    expect(Number(order!.subtotal)).toBe(200);
    expect(Number(order!.deliveryFee)).toBe(300);
    expect(Number(order!.total)).toBe(500);
    expect(order!.items[0].quantity).toBe(2);
    expect(order!.status).toBe("CONFIRMED"); // COD auto-confirm
    expect(order!.paymentStatus).toBe("PENDING");
    expect(order!.payments[0].provider).toBe("CASH");

    const fresh = await prisma.product.findUnique({ where: { id: product.id } });
    expect(fresh?.stockQuantity).toBe(3);

    const movement = await prisma.inventory.findFirst({
      where: { productId: product.id, type: "OUT" },
    });
    expect(movement?.quantity).toBe(2);
    expect(movement?.balanceAfter).toBe(3);
  });

  it("recomputes server-side totals and applies a percentage coupon", async () => {
    const product = await makeProduct({ price: 200, stock: 5, slug: `co-coupon-${suffix}` });
    const code = `TST${suffix}`;
    await prisma.coupon.create({
      data: { code, type: "PERCENT", value: 10, minSubtotal: 100, isActive: true },
    });
    const cart = await resolveCart([{ productId: product.id, quantity: 2 }]);

    const result = await createOrder(
      { ...baseInput, couponCode: code },
      userId,
      baseInput.email,
      cart,
    );
    const order = await prisma.order.findUnique({
      where: { orderNumber: result.orderNumber },
      include: { couponUsage: true },
    });
    expect(Number(order!.subtotal)).toBe(400);
    expect(Number(order!.discount)).toBe(40);
    expect(Number(order!.total)).toBe(660); // 400 - 40 + 300 delivery
    expect(order!.couponCode).toBe(code);
    expect(order!.couponUsage?.amount.toString()).toBe("40");

    const coupon = await prisma.coupon.findUnique({ where: { code } });
    expect(coupon?.usedCount).toBe(1);
  });

  it("blocks prescription medicines without a pharmacist-approved prescription", async () => {
    const product = await makeProduct({ price: 500, stock: 3, rx: true, slug: `co-rx-${suffix}` });
    const cart = await resolveCart([{ productId: product.id, quantity: 1 }]);

    await expect(
      createOrder(baseInput, userId, baseInput.email, cart),
    ).rejects.toBeInstanceOf(CheckoutError);
  });

  it("rejects orders that exceed available stock", async () => {
    const product = await makeProduct({ price: 100, stock: 1, slug: `co-stock-${suffix}` });
    const cart = await resolveCart([{ productId: product.id, quantity: 2 }]);

    await expect(
      createOrder(baseInput, userId, baseInput.email, cart),
    ).rejects.toBeInstanceOf(CheckoutError);

    const fresh = await prisma.product.findUnique({ where: { id: product.id } });
    expect(fresh?.stockQuantity).toBe(1);
  });

  it("allows prescription items once an approved prescription exists", async () => {
    const product = await makeProduct({ price: 300, stock: 2, rx: true, slug: `co-rxok-${suffix}` });
    await prisma.prescription.create({
      data: {
        userId,
        customerName: "Checkout Test",
        email: baseInput.email,
        phone: baseInput.phone,
        fileKey: "test/key.pdf",
        fileName: "script.pdf",
        mimeType: "application/pdf",
        fileSize: 100,
        status: "APPROVED",
        productId: product.id,
      },
    });
    const cart = await resolveCart([{ productId: product.id, quantity: 1 }]);
    const result = await createOrder(baseInput, userId, baseInput.email, cart);
    expect(result.orderNumber).toMatch(/^GH-/);
    await prisma.prescription.deleteMany({ where: { userId } });
  });
});

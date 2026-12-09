import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { resolveCart, type ResolvedCart } from "@/lib/cart";
import { roundMoney } from "@/lib/money";
import { generateOrderNumber } from "@/lib/utils";
import { deliveryFee, freeDeliveryThreshold } from "@/lib/site";
import { initiateStkPush, getMpesaMode, normalizeKenyanPhone } from "@/lib/mpesa";
import type { CheckoutInput } from "@/lib/validations";

export class CheckoutError extends Error {}

export type CouponResult = {
  couponId: string | null;
  code: string | null;
  discount: number;
  message: string | null;
};

export async function evaluateCoupon(
  code: string | undefined,
  subtotal: number,
): Promise<CouponResult> {
  if (!code) return { couponId: null, code: null, discount: 0, message: null };
  const normalized = code.trim().toUpperCase();
  const coupon = await prisma.coupon.findUnique({ where: { code: normalized } });
  if (!coupon || !coupon.isActive) {
    return { couponId: null, code: null, discount: 0, message: "Coupon code not found." };
  }
  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    return { couponId: null, code: null, discount: 0, message: "This coupon is not active yet." };
  }
  if (coupon.expiresAt && coupon.expiresAt < now) {
    return { couponId: null, code: null, discount: 0, message: "This coupon has expired." };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { couponId: null, code: null, discount: 0, message: "This coupon has reached its usage limit." };
  }
  if (coupon.minSubtotal && subtotal < Number(coupon.minSubtotal)) {
    return {
      couponId: null,
      code: null,
      discount: 0,
      message: `This coupon requires a minimum spend of KSh ${Number(coupon.minSubtotal).toLocaleString("en-KE")}.`,
    };
  }
  let discount = 0;
  if (coupon.type === "PERCENT") {
    discount = roundMoney((subtotal * Number(coupon.value)) / 100);
  } else {
    discount = roundMoney(Number(coupon.value));
  }
  discount = Math.min(discount, subtotal);
  return { couponId: coupon.id, code: coupon.code, discount, message: null };
}

async function assertPrescriptions(cart: ResolvedCart, userId: string | null) {
  const rxItems = cart.items.filter((i) => i.requiresPrescription);
  if (rxItems.length === 0) return;
  if (!userId) {
    throw new CheckoutError(
      "Prescription medicines require a signed-in account and a pharmacist-approved prescription. Please sign in and upload your prescription first.",
    );
  }
  const approved = await prisma.prescription.findMany({
    where: { userId, status: "APPROVED" },
    select: { productId: true },
  });
  const covered = new Set(
    approved.map((p) => p.productId).filter((v): v is string => !!v),
  );
  const hasGeneric = approved.some((p) => p.productId === null);
  for (const item of rxItems) {
    if (!hasGeneric && !covered.has(item.productId)) {
      throw new CheckoutError(
        `A pharmacist-approved prescription is required for ${item.name}. Upload it from the prescription page, then place your order once approved.`,
      );
    }
  }
}

export type CreateOrderResult = {
  orderNumber: string;
  total: number;
  paymentStatus: string;
  mock: boolean;
  message: string;
};

export async function createOrder(
  input: CheckoutInput,
  userId: string | null,
  userEmail?: string,
  cartOverride?: ResolvedCart,
): Promise<CreateOrderResult> {
  const cart = cartOverride ?? (await resolveCart());
  if (cart.items.length === 0) {
    throw new CheckoutError("Your cart is empty.");
  }

  await assertPrescriptions(cart, userId);

  if (input.paymentMethod === "CARD") {
    throw new CheckoutError(
      "Card payments are not enabled yet on this deployment. Please choose M-Pesa. Card integration is supported by the payment provider interface and can be enabled once a Kenyan gateway is configured.",
    );
  }

  let mpesaPhone: string | null = null;
  if (input.paymentMethod === "MPESA") {
    mpesaPhone = normalizeKenyanPhone(input.mpesaPhone || input.phone);
    if (!mpesaPhone) {
      throw new CheckoutError("Enter a valid Safaricom number for the M-Pesa prompt.");
    }
  }

  const coupon = await evaluateCoupon(input.couponCode, cart.subtotal);
  if (input.couponCode && coupon.message) throw new CheckoutError(coupon.message);

  const subtotal = cart.subtotal;
  const discount = coupon.discount;
  const fee = subtotal >= freeDeliveryThreshold ? 0 : deliveryFee;
  const total = roundMoney(subtotal - discount + fee);
  if (total < 1) throw new CheckoutError("Order total is invalid.");

  const orderNumber = generateOrderNumber();

  // Reserve stock and create the order atomically.
  const order = await prisma.$transaction(
    async (tx) => {
      for (const item of cart.items) {
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            isActive: true,
            deletedAt: null,
            stockQuantity: { gte: item.quantity },
          },
          data: { stockQuantity: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          throw new CheckoutError(
            `${item.name} does not have enough stock. Please update your cart.`,
          );
        }
        const fresh = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stockQuantity: true },
        });
        await tx.inventory.create({
          data: {
            productId: item.productId,
            type: "OUT",
            quantity: item.quantity,
            balanceAfter: fresh?.stockQuantity ?? 0,
            reason: `Order ${orderNumber}`,
            reference: orderNumber,
          },
        });
      }

      if (coupon.couponId) {
        const current = await tx.coupon.findUnique({
          where: { id: coupon.couponId },
        });
        if (
          !current ||
          !current.isActive ||
          (current.maxUses !== null && current.usedCount >= current.maxUses)
        ) {
          throw new CheckoutError("This coupon is no longer available.");
        }
        await tx.coupon.update({
          where: { id: coupon.couponId },
          data: { usedCount: { increment: 1 } },
        });
      }

      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: userId ?? undefined,
          email: input.email || userEmail || "",
          customerName: input.customerName,
          phone: input.phone,
          county: input.county,
          town: input.town,
          address: input.address,
          deliveryInstructions: input.deliveryInstructions || null,
          subtotal,
          discount,
          deliveryFee: fee,
          total,
          couponCode: coupon.code,
          status: "PENDING",
          paymentStatus: "PENDING",
          paymentMethod: input.paymentMethod,
          stockCommitted: true,
          items: {
            create: cart.items.map((i) => ({
              productId: i.productId,
              productName: i.name,
              sku: i.sku,
              unitPrice: i.price,
              quantity: i.quantity,
              lineTotal: i.lineTotal,
              requiresPrescription: i.requiresPrescription,
            })),
          },
          statusHistory: {
            create: {
              toStatus: "PENDING",
              note: "Order placed.",
            },
          },
          delivery: {
            create: {
              method: "standard",
              fee,
              county: input.county,
              status: "PENDING",
            },
          },
          payments: {
            create: {
              provider:
                input.paymentMethod === "MPESA"
                  ? "MPESA"
                  : input.paymentMethod === "CARD"
                    ? "CARD"
                    : "CASH",
              method: input.paymentMethod,
              amount: total,
              status: "INITIATED",
              phone: mpesaPhone ?? input.phone,
            },
          },
        },
        include: { payments: true },
      });

      if (coupon.couponId) {
        await tx.couponUsage.create({
          data: {
            couponId: coupon.couponId,
            userId: userId ?? undefined,
            orderId: created.id,
            amount: discount,
          },
        });
      }

      return created;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );

  const payment = order.payments[0];
  if (!payment) throw new CheckoutError("Could not create payment record.");

  if (input.paymentMethod === "MPESA") {
    const result = await initiateStkPush({
      phone: mpesaPhone!,
      amount: total,
      accountReference: orderNumber.replace(/[^A-Za-z0-9]/g, "").slice(0, 12),
      transactionDesc: `Getmo order ${orderNumber}`.slice(0, 60),
    });

    if (!result.ok) {
      // Compensating transaction: release stock and cancel the unpaid order.
      await prisma.$transaction(async (tx) => {
        for (const item of cart.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stockQuantity: { increment: item.quantity } },
          });
          const fresh = await tx.product.findUnique({
            where: { id: item.productId },
            select: { stockQuantity: true },
          });
          await tx.inventory.create({
            data: {
              productId: item.productId,
              type: "ADJUSTMENT",
              quantity: item.quantity,
              balanceAfter: fresh?.stockQuantity ?? 0,
              reason: `Payment initiation failed for ${orderNumber}`,
              reference: orderNumber,
            },
          });
        }
        if (coupon.couponId) {
          await tx.coupon.update({
            where: { id: coupon.couponId },
            data: { usedCount: { decrement: 1 } },
          });
          await tx.couponUsage.deleteMany({ where: { orderId: order.id } });
        }
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: "FAILED",
            failureReason: result.error ?? "M-Pesa request failed.",
          },
        });
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: "CANCELLED",
            paymentStatus: "FAILED",
            cancelledAt: new Date(),
            stockCommitted: false,
          },
        });
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: "PENDING",
            toStatus: "CANCELLED",
            note: `Cancelled automatically: ${result.error ?? "M-Pesa request failed."}`,
          },
        });
      });
      throw new CheckoutError(
        result.error ||
          "We could not start the M-Pesa payment. You have not been charged; please try again.",
      );
    }

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "PENDING",
        merchantRequestId: result.merchantRequestId,
        checkoutRequestId: result.checkoutRequestId,
      },
    });

    return {
      orderNumber,
      total,
      paymentStatus: "PENDING",
      mock: result.mock || getMpesaMode() === "mock",
      message: result.customerMessage ?? "Check your phone for the M-Pesa prompt.",
    };
  }

  // Cash on delivery
  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { status: "PENDING" },
    }),
    prisma.order.update({
      where: { id: order.id },
      data: { status: "CONFIRMED" },
    }),
    prisma.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: "PENDING",
        toStatus: "CONFIRMED",
        note: "Cash on delivery order confirmed.",
      },
    }),
  ]);

  return {
    orderNumber,
    total,
    paymentStatus: "PENDING",
    mock: false,
    message: "Order confirmed. Please have payment ready on delivery.",
  };
}

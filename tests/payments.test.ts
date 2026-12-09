import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/db";
import { processMpesaCallback } from "@/lib/payments";

const stamp = Date.now();
const email = `payment-test-${stamp}@example.test`;
let userId: string;

async function makeOrder(total: number, checkoutRequestId: string) {
  return prisma.order.create({
    data: {
      orderNumber: `GH-TEST-${checkoutRequestId.replace(/[^A-Za-z0-9]/g, "")}`,
      userId,
      email,
      customerName: "Payment Test",
      phone: "254712345678",
      county: "Nairobi",
      town: "Test",
      address: "Test address",
      subtotal: total,
      deliveryFee: 0,
      total,
      status: "PENDING",
      paymentStatus: "PENDING",
      paymentMethod: "MPESA",
      payments: {
        create: {
          provider: "MPESA",
          method: "MPESA",
          amount: total,
          status: "PENDING",
          checkoutRequestId,
          merchantRequestId: `MR-${checkoutRequestId}`,
          phone: "254712345678",
        },
      },
    },
    include: { payments: true },
  });
}

function callback(checkoutRequestId: string, amount: number, code = 0) {
  return {
    Body: {
      stkCallback: {
        MerchantRequestID: `MR-${checkoutRequestId}`,
        CheckoutRequestID: checkoutRequestId,
        ResultCode: code,
        ResultDesc: code === 0 ? "Success" : "Cancelled",
        ...(code === 0
          ? {
              CallbackMetadata: {
                Item: [
                  { Name: "Amount", Value: amount },
                  { Name: "MpesaReceiptNumber", Value: "TESTRECEIPT1" },
                  { Name: "PhoneNumber", Value: "254712345678" },
                ],
              },
            }
          : {}),
      },
    },
  };
}

beforeAll(async () => {
  const user = await prisma.user.create({
    data: {
      name: "Payment Test",
      email,
      passwordHash: "not-used",
      role: "CUSTOMER",
    },
  });
  userId = user.id;
});

afterAll(async () => {
  await prisma.order.deleteMany({ where: { userId } });
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
});

describe("M-Pesa callback processing", () => {
  it("marks a valid payment successful and confirms the order", async () => {
    const cr = `CR-OK-${stamp}`;
    const order = await makeOrder(1500, cr);

    const result = await processMpesaCallback(callback(cr, 1500));
    expect(result.ok).toBe(true);
    expect(result.ignored).toBeFalsy();

    const payment = await prisma.payment.findFirst({ where: { orderId: order.id } });
    expect(payment?.status).toBe("SUCCESSFUL");
    expect(payment?.providerReceipt).toBe("TESTRECEIPT1");

    const updated = await prisma.order.findUnique({ where: { id: order.id } });
    expect(updated?.paymentStatus).toBe("PAID");
    expect(updated?.status).toBe("CONFIRMED");
  });

  it("is idempotent for duplicate callbacks", async () => {
    const cr = `CR-DUP-${stamp}`;
    const order = await makeOrder(800, cr);

    await processMpesaCallback(callback(cr, 800));
    const second = await processMpesaCallback(callback(cr, 800));

    expect(second.ok).toBe(true);
    expect(second.ignored).toBe(true);

    const events = await prisma.paymentEvent.count({
      where: { payment: { orderId: order.id }, type: "SUCCESS" },
    });
    expect(events).toBe(1);
  });

  it("refuses to confirm when the paid amount is wrong", async () => {
    const cr = `CR-BAD-${stamp}`;
    const order = await makeOrder(1000, cr);

    const result = await processMpesaCallback(callback(cr, 100));
    expect(result.ok).toBe(false);

    const payment = await prisma.payment.findFirst({ where: { orderId: order.id } });
    expect(payment?.status).toBe("FAILED");

    const updated = await prisma.order.findUnique({ where: { id: order.id } });
    expect(updated?.paymentStatus).not.toBe("PAID");
  });

  it("records a failed payment for a cancelled request", async () => {
    const cr = `CR-CANCEL-${stamp}`;
    const order = await makeOrder(600, cr);

    const result = await processMpesaCallback(callback(cr, 0, 1032));
    expect(result.ok).toBe(true);

    const payment = await prisma.payment.findFirst({ where: { orderId: order.id } });
    expect(payment?.status).toBe("CANCELLED");
  });

  it("ignores callbacks for unknown transactions", async () => {
    const result = await processMpesaCallback(callback(`CR-UNKNOWN-${stamp}`, 100));
    expect(result.ok).toBe(false);
  });
});

"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";
import { reconcileMpesaPayment } from "@/lib/payments";

export type AdminState = { error?: string; success?: string } | null;

export async function reconcilePaymentAction(paymentId: string) {
  const user = await requirePermission("transactions:read");
  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment) return { ok: false, message: "Transaction not found." };

  try {
    const result = await reconcileMpesaPayment(paymentId);
    await recordAudit({
      actorId: user.id,
      action: "payment.reconcile",
      entity: "Payment",
      entityId: paymentId,
      metadata: { ok: result.ok, message: result.message },
    });
    revalidatePath("/admin/transactions");
    revalidatePath("/admin/orders");
    return { ok: result.ok, message: result.message };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Reconciliation failed.",
    };
  }
}

export async function recordRefundAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("refunds:write");
  const orderId = String(formData.get("orderId") || "");
  const amount = Number(formData.get("amount"));
  const reason = String(formData.get("reason") || "").slice(0, 300);

  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return { error: "Invalid order." };
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Enter a valid refund amount." };
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payments: { where: { status: "SUCCESSFUL" }, take: 1 } },
  });
  if (!order) return { error: "Order not found." };
  if (order.paymentStatus !== "PAID") {
    return { error: "Only paid orders can be refunded." };
  }
  if (amount > Number(order.total)) {
    return { error: "Refund cannot exceed the order total." };
  }

  await prisma.refund.create({
    data: {
      orderId,
      paymentId: order.payments[0]?.id ?? null,
      amount,
      reason: reason || "Manual refund",
      status: "REQUESTED",
      createdById: user.id,
    },
  });
  await recordAudit({
    actorId: user.id,
    action: "refund.request",
    entity: "Order",
    entityId: orderId,
    metadata: { amount, reason },
  });
  revalidatePath("/admin/transactions");
  revalidatePath(`/admin/orders/${orderId}`);
  return {
    success:
      "Refund recorded as REQUESTED. Complete the reversal with the payment provider, then reconcile the transaction.",
  };
}

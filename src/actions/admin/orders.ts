"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { orderStatusSchema } from "@/lib/validations";
import { recordAudit } from "@/lib/audit";
import { notifyUser } from "@/lib/notifications";

export type AdminState = { error?: string; success?: string } | null;

const RESTORE_STATUSES = new Set(["CANCELLED", "RETURNED"]);

export async function updateOrderStatusAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("orders:write");
  const parsed = orderStatusSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid status update." };
  }
  const { orderId, status, note } = parsed.data;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, prescription: true, delivery: true },
  });
  if (!order) return { error: "Order not found." };
  if (order.status === status) return { success: "No change." };

  if (
    (status === "PROCESSING" ||
      status === "READY_FOR_DISPATCH" ||
      status === "DISPATCHED" ||
      status === "DELIVERED") &&
    order.paymentStatus !== "PAID" &&
    order.paymentMethod !== "CASH_ON_DELIVERY"
  ) {
    return {
      error:
        "This order is not paid. Confirm payment via the provider before advancing fulfilment.",
    };
  }

  if (
    (status === "READY_FOR_DISPATCH" || status === "DISPATCHED") &&
    order.items.some((i) => i.requiresPrescription) &&
    order.prescription?.status !== "APPROVED"
  ) {
    return {
      error:
        "This order contains prescription items but no approved prescription is linked. A pharmacist must approve the prescription before dispatch.",
    };
  }

  await prisma.$transaction(async (tx) => {
    if (
      RESTORE_STATUSES.has(status) &&
      order.stockCommitted &&
      !RESTORE_STATUSES.has(order.status)
    ) {
      for (const item of order.items) {
        if (!item.productId) continue;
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
            type: "IN",
            quantity: item.quantity,
            balanceAfter: fresh?.stockQuantity ?? 0,
            reason: `Order ${order.orderNumber} ${status.toLowerCase()}`,
            reference: order.orderNumber,
            createdById: user.id,
          },
        });
      }
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        status,
        ...(RESTORE_STATUSES.has(status)
          ? { cancelledAt: new Date(), stockCommitted: false }
          : {}),
      },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: order.status,
        toStatus: status,
        note: note || null,
        changedById: user.id,
      },
    });

    if (order.delivery) {
      await tx.delivery.update({
        where: { orderId },
        data: {
          status:
            status === "DELIVERED"
              ? "DELIVERED"
              : status === "DISPATCHED"
                ? "DISPATCHED"
                : order.delivery.status,
          ...(status === "DISPATCHED" ? { dispatchedAt: new Date() } : {}),
          ...(status === "DELIVERED" ? { deliveredAt: new Date() } : {}),
        },
      });
    }
  });

  await notifyUser({
    userId: order.userId,
    type: "order.status",
    title: `Order ${order.orderNumber} update`,
    body: `Your order status is now: ${status.replaceAll("_", " ").toLowerCase()}.`,
  });
  await recordAudit({
    actorId: user.id,
    action: "order.status",
    entity: "Order",
    entityId: orderId,
    metadata: { from: order.status, to: status },
  });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/account/orders");
  return { success: "Order status updated." };
}

export async function addOrderNoteAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("orders:write");
  const orderId = String(formData.get("orderId") || "");
  const note = String(formData.get("note") || "").trim().slice(0, 1000);
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return { error: "Invalid order." };
  if (!note) return { error: "Enter a note." };

  await prisma.order.update({
    where: { id: orderId },
    data: {
      internalNotes: note,
    },
  });
  await recordAudit({
    actorId: user.id,
    action: "order.note",
    entity: "Order",
    entityId: orderId,
  });
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: "Internal note saved." };
}

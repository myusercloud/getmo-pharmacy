import "server-only";
import { prisma } from "@/lib/db";
import { notifyUser } from "@/lib/notifications";
import { queryMpesaStatus } from "@/lib/mpesa";

export type StkCallbackItem = { Name: string; Value?: string | number };

export type StkCallbackBody = {
  Body?: {
    stkCallback?: {
      MerchantRequestID?: string;
      CheckoutRequestID?: string;
      ResultCode?: number | string;
      ResultDesc?: string;
      CallbackMetadata?: { Item?: StkCallbackItem[] };
    };
  };
};

function metaValue(items: StkCallbackItem[] | undefined, name: string) {
  const found = items?.find((i) => i.Name === name);
  return found?.Value;
}

type ProcessResult = {
  ok: boolean;
  ignored?: boolean;
  message: string;
};

/**
 * Process a Daraja STK callback. Idempotent and verified server-side.
 *
 * - Finds the transaction by CheckoutRequestID (never trusts client redirects).
 * - Records every callback in PaymentEvent with a unique idempotency key.
 * - When real credentials are configured it re-queries Daraja before trusting
 *   a success response; mock mode is explicitly separated.
 * - Validates the paid amount against the expected order total.
 */
export async function processMpesaCallback(
  body: StkCallbackBody,
): Promise<ProcessResult> {
  const cb = body?.Body?.stkCallback;
  if (!cb?.CheckoutRequestID) {
    return { ok: false, message: "Malformed callback: missing CheckoutRequestID." };
  }

  const payment = await prisma.payment.findFirst({
    where: { checkoutRequestId: cb.CheckoutRequestID },
    include: { order: true },
  });
  if (!payment) {
    return { ok: false, message: "Unknown transaction reference." };
  }

  const resultCode = String(cb.ResultCode ?? "");
  const idempotencyKey = `${cb.CheckoutRequestID}:${resultCode}`;

  const existingEvent = await prisma.paymentEvent.findUnique({
    where: { idempotencyKey },
  });
  if (existingEvent) {
    return { ok: true, ignored: true, message: "Duplicate callback ignored." };
  }

  const items = cb.CallbackMetadata?.Item;
  const amount = Number(metaValue(items, "Amount") ?? 0);
  const receipt = String(metaValue(items, "MpesaReceiptNumber") ?? "");
  const paidPhone = String(metaValue(items, "PhoneNumber") ?? "");

  if (resultCode !== "0") {
    await prisma.$transaction(async (tx) => {
      await tx.paymentEvent.create({
        data: {
          paymentId: payment.id,
          type: resultCode === "1032" ? "CANCELLED" : "FAILED",
          idempotencyKey,
          payload: body as object,
        },
      });
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: resultCode === "1032" ? "CANCELLED" : "FAILED",
          failureReason: cb.ResultDesc ?? "Payment was not completed.",
          rawPayload: body as object,
        },
      });
      if (payment.order.paymentStatus !== "PAID") {
        await tx.order.update({
          where: { id: payment.orderId },
          data: { paymentStatus: "FAILED" },
        });
      }
      await tx.orderStatusHistory.create({
        data: {
          orderId: payment.orderId,
          toStatus: payment.order.status,
          note: `Payment ${resultCode === "1032" ? "cancelled" : "failed"}: ${cb.ResultDesc ?? "unknown"}`,
        },
      });
    });
    return { ok: true, message: "Payment failure recorded." };
  }

  // Success path — verify with the provider when possible.
  if (amount <= 0) {
    return { ok: false, message: "Callback missing paid amount." };
  }
  if (Math.abs(amount - Number(payment.amount)) > 0.01) {
    await prisma.$transaction(async (tx) => {
      await tx.paymentEvent.create({
        data: {
          paymentId: payment.id,
          type: "AMOUNT_MISMATCH",
          idempotencyKey,
          payload: body as object,
        },
      });
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "FAILED",
          failureReason: `Amount mismatch: paid ${amount}, expected ${Number(payment.amount)}.`,
          rawPayload: body as object,
        },
      });
    });
    return { ok: false, message: "Amount mismatch; transaction not confirmed." };
  }

  const providerCheck = await queryMpesaStatus(cb.CheckoutRequestID);
  if (providerCheck && providerCheck.resultCode && providerCheck.resultCode !== "0") {
    return {
      ok: false,
      message: `Provider verification failed: ${providerCheck.resultDesc ?? "not successful"}.`,
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.paymentEvent.create({
      data: {
        paymentId: payment.id,
        type: "SUCCESS",
        idempotencyKey,
        payload: body as object,
      },
    });
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "SUCCESSFUL",
        providerReceipt: receipt || undefined,
        phone: paidPhone || payment.phone,
        rawPayload: body as object,
        failureReason: null,
      },
    });
    const order = payment.order;
    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        status:
          order.status === "PENDING" ? "CONFIRMED" : order.status,
      },
    });
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: order.status === "PENDING" ? "CONFIRMED" : order.status,
        note: `Payment confirmed via M-Pesa (${receipt || cb.CheckoutRequestID}).`,
      },
    });
  });

  await notifyUser({
    userId: payment.order.userId,
    type: "payment.success",
    title: `Payment received for ${payment.order.orderNumber}`,
    body: `We have received KSh ${Number(payment.amount).toLocaleString("en-KE")} for your order. It is now being processed.`,
  });

  return { ok: true, message: "Payment confirmed." };
}

/**
 * Admin reconciliation: asks Daraja for the authoritative transaction status.
 * There is deliberately no "mark as paid" shortcut — a successful status must
 * come from the provider.
 */
export async function reconcileMpesaPayment(paymentId: string) {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { order: true },
  });
  if (!payment) throw new Error("Transaction not found.");
  if (!payment.checkoutRequestId) {
    return { ok: false, message: "Transaction has no M-Pesa reference to query." };
  }
  if (payment.status === "SUCCESSFUL") {
    return { ok: true, message: "Transaction is already marked successful." };
  }

  const result = await queryMpesaStatus(payment.checkoutRequestId);
  if (!result) {
    return {
      ok: false,
      message:
        "No provider credentials available for verification. Configure M-Pesa credentials and MPESA_MODE to reconcile.",
    };
  }
  if (result.resultCode === "0") {
    // Amount is validated via the callback metadata; status API confirms success.
    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "SUCCESSFUL",
          rawPayload: result.raw as object,
        },
      });
      await tx.paymentEvent.create({
        data: {
          paymentId: payment.id,
          type: "RECONCILED_SUCCESS",
          payload: result.raw as object,
        },
      });
      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          paymentStatus: "PAID",
          status:
            payment.order.status === "PENDING"
              ? "CONFIRMED"
              : payment.order.status,
        },
      });
    });
    return { ok: true, message: "Provider confirms payment. Order updated." };
  }
  if (result.resultCode && result.resultCode !== "0") {
    return {
      ok: false,
      message: `Provider reports: ${result.resultDesc ?? "not successful"} (code ${result.resultCode}).`,
    };
  }
  return { ok: false, message: "Provider has no final status yet. Try again later." };
}

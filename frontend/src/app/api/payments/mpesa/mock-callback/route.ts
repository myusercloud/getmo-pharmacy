import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { processMpesaCallback, type StkCallbackBody } from "@/lib/payments";
import { getMpesaMode } from "@/lib/mpesa";

export const dynamic = "force-dynamic";

/**
 * DEVELOPMENT-ONLY M-Pesa callback simulator.
 *
 * This does NOT mark an order paid directly — it constructs a provider-shaped
 * callback and runs it through the same verified, idempotent handler used by the
 * real Daraja callback. Disabled unless MPESA_MODE=mock and not production.
 */
export async function POST(request: Request) {
  const allowMock =
    getMpesaMode() === "mock" &&
    (process.env.NODE_ENV !== "production" ||
      process.env.ALLOW_MOCK_CALLBACK === "true");
  if (!allowMock) {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    checkoutRequestId?: string;
    resultCode?: number;
    resultDesc?: string;
    receipt?: string;
  };

  if (!body.checkoutRequestId) {
    return NextResponse.json({ error: "checkoutRequestId required" }, { status: 400 });
  }

  const payment = await prisma.payment.findFirst({
    where: { checkoutRequestId: body.checkoutRequestId },
  });
  if (!payment) {
    return NextResponse.json({ error: "Unknown checkoutRequestId" }, { status: 404 });
  }

  const resultCode = typeof body.resultCode === "number" ? body.resultCode : 0;
  const callback: StkCallbackBody = {
    Body: {
      stkCallback: {
        MerchantRequestID: payment.merchantRequestId ?? "MOCK-MR",
        CheckoutRequestID: body.checkoutRequestId,
        ResultCode: resultCode,
        ResultDesc:
          body.resultDesc ??
          (resultCode === 0 ? "The service request is processed successfully." : "Request cancelled by user"),
        ...(resultCode === 0
          ? {
              CallbackMetadata: {
                Item: [
                  { Name: "Amount", Value: Number(payment.amount) },
                  {
                    Name: "MpesaReceiptNumber",
                    Value: body.receipt ?? `MOCK${Date.now().toString().slice(-8)}`,
                  },
                  { Name: "TransactionDate", Value: Date.now() },
                  { Name: "PhoneNumber", Value: payment.phone ?? "254700000000" },
                ],
              },
            }
          : {}),
      },
    },
  };

  const result = await processMpesaCallback(callback);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}

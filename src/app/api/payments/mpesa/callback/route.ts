import { NextResponse } from "next/server";
import { processMpesaCallback, type StkCallbackBody } from "@/lib/payments";

export const dynamic = "force-dynamic";

/**
 * Safaricom Daraja STK callback endpoint.
 * Always respond 200 so Daraja does not retry indefinitely; processing errors
 * are logged and reconciled via the transaction status API.
 */
export async function POST(request: Request) {
  let body: StkCallbackBody;
  try {
    body = (await request.json()) as StkCallbackBody;
  } catch {
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Invalid payload" }, { status: 200 });
  }

  try {
    const result = await processMpesaCallback(body);
    if (!result.ok) {
      console.warn("[mpesa:callback]", result.message);
    }
  } catch (err) {
    console.error("[mpesa:callback] processing error", err);
  }

  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}

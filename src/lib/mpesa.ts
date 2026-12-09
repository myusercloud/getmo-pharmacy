import "server-only";

const SANDBOX_BASE = "https://sandbox.safaricom.co.ke";
const PROD_BASE = "https://api.safaricom.co.ke";

export type MpesaMode = "mock" | "sandbox" | "live";

export function getMpesaMode(): MpesaMode {
  const raw = (process.env.MPESA_MODE || "").toLowerCase();
  if (raw === "mock" || raw === "sandbox" || raw === "live") return raw;
  // Auto-detect: if credentials exist, default to sandbox, else mock.
  return process.env.MPESA_CONSUMER_KEY && process.env.MPESA_CONSUMER_SECRET
    ? "sandbox"
    : "mock";
}

function baseUrl() {
  return (process.env.MPESA_ENV || "sandbox") === "production"
    ? PROD_BASE
    : SANDBOX_BASE;
}

export function mpesaConfigured() {
  return Boolean(
    process.env.MPESA_CONSUMER_KEY &&
      process.env.MPESA_CONSUMER_SECRET &&
      process.env.MPESA_PASSKEY &&
      process.env.MPESA_SHORTCODE,
  );
}

/** Normalize Kenyan phone numbers to the 2547XXXXXXXX format. */
export function normalizeKenyanPhone(input: string): string | null {
  const digits = input.replace(/[^\d]/g, "");
  if (/^0(7|1)\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^254(7|1)\d{8}$/.test(digits)) return digits;
  if (/^(7|1)\d{8}$/.test(digits)) return `254${digits}`;
  return null;
}

export function mpesaTimestamp(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${get("year")}${get("month")}${get("day")}${get("hour")}${get("minute")}${get("second")}`;
}

let tokenCache: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 30_000) {
    return tokenCache.token;
  }
  const auth = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`,
  ).toString("base64");
  const res = await fetch(`${baseUrl()}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`M-Pesa auth failed (${res.status})`);
  }
  const data = (await res.json()) as { access_token: string; expires_in: string };
  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (Number(data.expires_in) || 3599) * 1000,
  };
  return data.access_token;
}

export type StkPushInput = {
  phone: string;
  amount: number;
  accountReference: string;
  transactionDesc: string;
  callbackUrl?: string;
};

export type StkPushResult = {
  ok: boolean;
  mock: boolean;
  merchantRequestId?: string;
  checkoutRequestId?: string;
  customerMessage?: string;
  error?: string;
};

export async function initiateStkPush(
  input: StkPushInput,
): Promise<StkPushResult> {
  const mode = getMpesaMode();
  const phone = normalizeKenyanPhone(input.phone);
  if (!phone) {
    return { ok: false, mock: mode === "mock", error: "Enter a valid Safaricom number, e.g. 0712 345 678." };
  }

  if (mode === "mock") {
    return {
      ok: true,
      mock: true,
      merchantRequestId: `MOCK-MR-${Date.now()}`,
      checkoutRequestId: `MOCK-CR-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      customerMessage:
        "Sandbox mode: no real M-Pesa prompt is sent. This order stays pending until a simulated callback is delivered in development or an administrator reconciles it.",
    };
  }

  if (!mpesaConfigured()) {
    return {
      ok: false,
      mock: false,
      error: "M-Pesa credentials are not configured on the server.",
    };
  }

  try {
    const timestamp = mpesaTimestamp();
    const shortcode = process.env.MPESA_SHORTCODE!;
    const passkey = process.env.MPESA_PASSKEY!;
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString(
      "base64",
    );
    const callbackUrl =
      input.callbackUrl ||
      process.env.MPESA_CALLBACK_URL ||
      `${process.env.NEXT_PUBLIC_APP_URL}/api/payments/mpesa/callback`;

    const res = await fetch(`${baseUrl()}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await getAccessToken()}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType:
          process.env.MPESA_TRANSACTION_TYPE || "CustomerPayBillOnline",
        Amount: Math.max(1, Math.round(input.amount)),
        PartyA: phone,
        PartyB: shortcode,
        PhoneNumber: phone,
        CallBackURL: callbackUrl,
        AccountReference: input.accountReference.slice(0, 12),
        TransactionDesc: input.transactionDesc.slice(0, 60),
      }),
    });

    const data = (await res.json()) as Record<string, unknown>;
    if (!res.ok || data.ResponseCode !== "0") {
      return {
        ok: false,
        mock: false,
        error:
          (data.errorMessage as string) ||
          (data.ResponseDescription as string) ||
          `STK push failed (${res.status})`,
      };
    }
    return {
      ok: true,
      mock: false,
      merchantRequestId: data.MerchantRequestID as string,
      checkoutRequestId: data.CheckoutRequestID as string,
      customerMessage: data.CustomerMessage as string,
    };
  } catch (err) {
    return {
      ok: false,
      mock: false,
      error: err instanceof Error ? err.message : "Could not reach M-Pesa.",
    };
  }
}

export type MpesaQueryResult = {
  responseCode: string;
  resultCode?: string;
  resultDesc?: string;
  raw: unknown;
};

/** Verify a transaction with the Daraja Transaction Status API. */
export async function queryMpesaStatus(
  checkoutRequestId: string,
): Promise<MpesaQueryResult | null> {
  const mode = getMpesaMode();
  if (mode === "mock" || !mpesaConfigured()) return null;
  try {
    const timestamp = mpesaTimestamp();
    const shortcode = process.env.MPESA_SHORTCODE!;
    const passkey = process.env.MPESA_PASSKEY!;
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString(
      "base64",
    );
    const res = await fetch(`${baseUrl()}/mpesa/stkpushquery/v1/query`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await getAccessToken()}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      }),
    });
    const data = (await res.json()) as Record<string, unknown>;
    return {
      responseCode: String(data.ResponseCode ?? ""),
      resultCode: data.ResultCode ? String(data.ResultCode) : undefined,
      resultDesc: data.ResultDesc ? String(data.ResultDesc) : undefined,
      raw: data,
    };
  } catch {
    return null;
  }
}

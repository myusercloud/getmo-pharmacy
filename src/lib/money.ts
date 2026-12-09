import { Prisma } from "@prisma/client";

export const CURRENCY = "KES";

/** Format a number/string as Kenyan Shillings, e.g. KES 1,250.00 */
export function formatKES(value: number | string | Prisma.Decimal): string {
  const n = typeof value === "string" ? Number(value) : Number(value);
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(Number.isFinite(n) ? n : 0)
    .replace("KES", "KSh");
}

/** Convert arbitrary input to a 2dp Decimal-safe string. */
export function toMoney(value: number | string): string {
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return "0.00";
  return (Math.round(n * 100) / 100).toFixed(2);
}

export function toDecimal(value: number | string): Prisma.Decimal {
  return new Prisma.Decimal(toMoney(value));
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function clampQty(qty: number, max = 20): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.min(Math.max(Math.trunc(qty), 1), max);
}

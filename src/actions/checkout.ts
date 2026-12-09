"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { clearCart, resolveCart } from "@/lib/cart";
import { checkoutSchema } from "@/lib/validations";
import {
  CheckoutError,
  createOrder,
  evaluateCoupon,
} from "@/lib/checkout";
import { rateLimit, clientKey } from "@/lib/rate-limit";

export type CheckoutState = { error?: string } | null;

export async function placeOrderAction(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const h = await headers();
  const limit = rateLimit(clientKey(h, "checkout"), 10, 120);
  if (!limit.allowed) {
    return { error: "Too many checkout attempts. Please wait a moment and try again." };
  }

  const raw = Object.fromEntries(formData);
  // Checkboxes arrive as "on" when checked; normalise consent explicitly.
  const parsed = checkoutSchema.safeParse({
    ...raw,
    consent: raw.consent === "on" || raw.consent === "true",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your details." };
  }

  const user = await getCurrentUser();

  try {
    const result = await createOrder(parsed.data, user?.id ?? null, user?.email);
    const store = await cookies();
    store.set("getmo_last_order", result.orderNumber, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 3,
    });
    await clearCart();
    revalidatePath("/", "layout");
    redirect(`/checkout/success/${result.orderNumber}`);
  } catch (err) {
    if (err instanceof CheckoutError) {
      return { error: err.message };
    }
    // Next.js redirect throws control-flow errors; re-throw them.
    if (err && typeof err === "object" && "digest" in err) throw err;
    console.error("Checkout failed", err);
    return {
      error:
        "Something went wrong while placing your order. You have not been charged. Please try again or contact support.",
    };
  }
}

export type CouponState =
  | { ok: true; discount: number; code: string; subtotal: number; total: number }
  | { ok: false; message: string }
  | null;

export async function applyCouponAction(
  _prev: CouponState,
  formData: FormData,
): Promise<CouponState> {
  const code = String(formData.get("couponCode") || "");
  if (!code.trim()) return { ok: false, message: "Enter a coupon code." };
  const cart = await resolveCart();
  if (cart.items.length === 0) return { ok: false, message: "Your cart is empty." };
  const result = await evaluateCoupon(code, cart.subtotal);
  if (result.message) return { ok: false, message: result.message };
  return {
    ok: true,
    discount: result.discount,
    code: result.code ?? code.toUpperCase(),
    subtotal: cart.subtotal,
    total: Math.max(0, cart.subtotal - result.discount + cart.deliveryFee),
  };
}

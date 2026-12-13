"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  Banknote,
  Check,
  CreditCard,
  Loader2,
  Lock,
  Pill,
  Smartphone,
  Tag,
  Truck,
} from "lucide-react";
import { placeOrderAction, applyCouponAction, type CheckoutState, type CouponState } from "@/actions/checkout";
import { formatKES } from "@/lib/money";
import { KENYA_COUNTIES } from "@/lib/site";
import { cn } from "@/lib/utils";

type CartItem = {
  productId: string;
  name: string;
  image: string | null;
  quantity: number;
  lineTotal: number;
  requiresPrescription: boolean;
};

export function CheckoutForm({
  items,
  subtotal,
  deliveryFee,
  user,
  defaultAddress,
  hasApprovedPrescription,
  hasPrescriptionItems,
}: {
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  user: { name: string; email: string; phone: string | null } | null;
  defaultAddress: {
    recipient: string;
    phone: string;
    county: string;
    town: string;
    address: string;
    instructions: string | null;
  } | null;
  hasApprovedPrescription: boolean;
  hasPrescriptionItems: boolean;
}) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(
    placeOrderAction,
    null,
  );
  const [payment, setPayment] = useState<"MPESA" | "CASH_ON_DELIVERY">("MPESA");
  const [coupon, setCoupon] = useState<CouponState>(null);
  const [couponPending, startCoupon] = useTransition();

  const discount = coupon && coupon.ok ? coupon.discount : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  function applyCoupon(formData: FormData) {
    startCoupon(async () => {
      const res = await applyCouponAction(null, formData);
      setCoupon(res);
    });
  }

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {state?.error && (
          <div role="alert" className="animate-shake flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{state.error}</span>
          </div>
        )}

        {hasPrescriptionItems && !hasApprovedPrescription && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <Pill className="mt-0.5 size-4 shrink-0" />
            <span>
              Your cart has prescription medicines. {user ? "You need a pharmacist-approved prescription" : "Sign in and upload a prescription"} before this order can be completed.{" "}
              <Link href="/prescriptions/upload" className="font-semibold underline">
                Upload now
              </Link>
              .
            </span>
          </div>
        )}

        <section className="rounded-xl border border-ink-100 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink-900">Contact details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className="mb-1 block text-xs font-medium text-ink-700">
                Full name
              </label>
              <input
                id="customerName"
                name="customerName"
                required
                defaultValue={defaultAddress?.recipient || user?.name || ""}
                className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="phone" className="mb-1 block text-xs font-medium text-ink-700">
                Phone number
              </label>
              <input
                id="phone"
                name="phone"
                required
                inputMode="tel"
                defaultValue={defaultAddress?.phone || user?.phone || ""}
                placeholder="0712 345 678"
                className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="email" className="mb-1 block text-xs font-medium text-ink-700">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                defaultValue={user?.email || ""}
                className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-ink-100 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink-900">Delivery address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="county" className="mb-1 block text-xs font-medium text-ink-700">
                County
              </label>
              <select
                id="county"
                name="county"
                required
                defaultValue={defaultAddress?.county || "Nairobi"}
                className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
              >
                {KENYA_COUNTIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="town" className="mb-1 block text-xs font-medium text-ink-700">
                Town / city / estate
              </label>
              <input
                id="town"
                name="town"
                required
                defaultValue={defaultAddress?.town || ""}
                className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="address" className="mb-1 block text-xs font-medium text-ink-700">
                Street address / building
              </label>
              <input
                id="address"
                name="address"
                required
                defaultValue={defaultAddress?.address || ""}
                className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="deliveryInstructions" className="mb-1 block text-xs font-medium text-ink-700">
                Delivery instructions (optional)
              </label>
              <textarea
                id="deliveryInstructions"
                name="deliveryInstructions"
                rows={2}
                defaultValue={defaultAddress?.instructions || ""}
                placeholder="Landmark, gate code, preferred delivery time…"
                className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-ink-100 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink-900">Payment method</h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <label
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm",
                payment === "MPESA" ? "border-brand-600 bg-brand-50 ring-1 ring-brand-500/20" : "border-ink-200",
              )}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="MPESA"
                checked={payment === "MPESA"}
                onChange={() => setPayment("MPESA")}
                className="accent-brand-700"
              />
              <Smartphone className="size-5 text-emerald-600" />
              <span>
                <span className="block font-semibold text-ink-900">M-Pesa</span>
                <span className="text-xs text-ink-500">STK push to your phone</span>
              </span>
            </label>
            <label
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm",
                payment === "CASH_ON_DELIVERY"
                  ? "border-brand-600 bg-brand-50 ring-1 ring-brand-500/20"
                  : "border-ink-200",
              )}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="CASH_ON_DELIVERY"
                checked={payment === "CASH_ON_DELIVERY"}
                onChange={() => setPayment("CASH_ON_DELIVERY")}
                className="accent-brand-700"
              />
              <Banknote className="size-5 text-brand-600" />
              <span>
                <span className="block font-semibold text-ink-900">Cash on delivery</span>
                <span className="text-xs text-ink-500">Pay the courier</span>
              </span>
            </label>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-lg border border-dashed border-ink-200 p-3 text-xs text-ink-500">
            <CreditCard className="size-4" />
            Card payments are coming soon through a Kenyan gateway. Use M-Pesa today.
          </div>

          {payment === "MPESA" && (
            <div className="mt-4">
              <label htmlFor="mpesaPhone" className="mb-1 block text-xs font-medium text-ink-700">
                M-Pesa number for the STK prompt
              </label>
              <input
                id="mpesaPhone"
                name="mpesaPhone"
                inputMode="tel"
                defaultValue={defaultAddress?.phone || user?.phone || ""}
                placeholder="0712 345 678"
                className="h-10 w-full max-w-xs rounded-lg border border-ink-200 px-3 text-sm"
              />
              <p className="mt-1 text-[11px] text-ink-400">
                You will receive a prompt on your phone to authorise payment.
              </p>
            </div>
          )}
        </section>

        <label className="flex items-start gap-2.5 rounded-xl border border-ink-100 bg-white p-4 text-xs leading-relaxed text-ink-600">
          <input type="checkbox" name="consent" required className="mt-0.5 size-4 rounded accent-brand-700" />
          <span>
            I agree to the{" "}
            <Link href="/terms" className="font-medium text-brand-700 underline">terms</Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-medium text-brand-700 underline">privacy policy</Link>,
            and confirm the information provided is accurate. I understand
            prescription medicines are dispensed only after pharmacist verification.
          </span>
        </label>
      </div>

      <aside className="lg:sticky lg:top-32 lg:self-start">
        <div className="rounded-xl border border-ink-100 bg-white p-5">
          <h2 className="text-base font-semibold text-ink-900">Order summary</h2>
          <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map((i) => (
              <li key={i.productId} className="flex gap-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-cream-100">
                  {i.image ? (
                    <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-ink-300">
                      <Pill className="size-4" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-medium text-ink-800">{i.name}</p>
                  <p className="text-[11px] text-ink-400">Qty {i.quantity}</p>
                </div>
                <span className="text-xs font-semibold text-ink-900">{formatKES(i.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-ink-100 pt-4">
            <label htmlFor="couponCode" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-700">
              <Tag className="size-3.5" /> Coupon code
            </label>
            <div className="flex gap-2">
              <input
                id="couponCode"
                name="couponCode"
                placeholder="WELCOME10"
                defaultValue={coupon && coupon.ok ? coupon.code : ""}
                className="h-9 w-full rounded-lg border border-ink-200 px-3 text-sm uppercase"
              />
            </div>
            <button
              type="button"
              onClick={(e) => {
                const input = (e.currentTarget.previousElementSibling as HTMLDivElement | null)?.querySelector("input");
                const fd = new FormData();
                if (input) fd.set("couponCode", input.value);
                applyCoupon(fd);
              }}
              className="mt-2 text-xs font-semibold text-brand-700 hover:underline"
            >
              {couponPending ? "Checking…" : "Apply coupon"}
            </button>
            {coupon && !coupon.ok && <p className="mt-1.5 text-xs text-red-600">{coupon.message}</p>}
            {coupon && coupon.ok && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-emerald-600">
                <Check className="size-3.5" /> Code {coupon.code} applied — you save {formatKES(coupon.discount)}.
              </p>
            )}
          </div>

          <dl className="mt-4 space-y-2 border-t border-ink-100 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-500">Subtotal</dt>
              <dd className="font-medium text-ink-900">{formatKES(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <dt>Discount</dt>
                <dd>−{formatKES(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-500">Delivery</dt>
              <dd className="font-medium text-ink-900">{deliveryFee === 0 ? "Free" : formatKES(deliveryFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink-100 pt-2.5 text-base">
              <dt className="font-semibold text-ink-900">Total</dt>
              <dd className="font-bold text-ink-900">{formatKES(total)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={pending}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60"
          >
            {pending ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Placing order…
              </>
            ) : payment === "MPESA" ? (
              <>
                <Lock className="size-4" /> Pay {formatKES(total)} with M-Pesa
              </>
            ) : (
              <>
                <Truck className="size-4" /> Place order
              </>
            )}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink-400">
            <Lock className="size-3.5" /> Server-verified totals · secure payment
          </p>
          {!user && (
            <p className="mt-3 text-center text-[11px] text-ink-400">
              Checking out as a guest.{" "}
              <Link href="/login?next=/checkout" className="font-medium text-brand-700 underline">
                Sign in
              </Link>{" "}
              to save your details.
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}
